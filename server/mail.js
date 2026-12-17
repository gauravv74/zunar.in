// Tiny SMTP client (implicit TLS, port 465), no npm dependencies.
// Env: SMTP_HOST, SMTP_PORT (465), SMTP_USER, SMTP_PASS, MAIL_FROM (defaults to SMTP_USER), MAIL_FROM_NAME.
const tls = require("tls");
const crypto = require("crypto");

const env = (k, d = "") => (process.env[k] || d).trim();
const mailConfigured = () => !!(env("SMTP_HOST") && env("SMTP_USER") && env("SMTP_PASS"));

const b64 = (s) => Buffer.from(String(s), "utf8").toString("base64");
const wrap76 = (s) => s.replace(/.{1,76}/g, "$&\r\n");
const encHeader = (s) => "=?UTF-8?B?" + b64(String(s).replace(/[\r\n]+/g, " ")) + "?=";
const noCRLF = (s) => String(s).replace(/[\r\n<>]+/g, "");

function buildMessage({ fromName, from, to, replyTo, subject, text, html }) {
  const boundary = "b_" + crypto.randomBytes(12).toString("hex");
  const domain = from.split("@")[1] || "localhost";
  return [
    `From: ${encHeader(fromName)} <${noCRLF(from)}>`,
    `To: <${noCRLF(to)}>`,
    replyTo ? `Reply-To: <${noCRLF(replyTo)}>` : null,
    `Subject: ${encHeader(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", wrap76(b64(text)),
    `--${boundary}`, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", wrap76(b64(html)),
    `--${boundary}--`, "",
  ].filter((x) => x !== null).join("\r\n");
}

// Sends one email. Resolves when the server accepts it; rejects on any SMTP error or timeout.
function sendMail({ to, replyTo, subject, text, html, timeoutMs = 15000 }) {
  const host = env("SMTP_HOST"), port = Number(env("SMTP_PORT", "465"));
  const user = env("SMTP_USER"), pass = env("SMTP_PASS");
  const from = env("MAIL_FROM", user), fromName = env("MAIL_FROM_NAME", "Zunar Orders");
  const message = buildMessage({ fromName, from, to, replyTo, subject, text, html });

  return new Promise((resolve, reject) => {
    const sock = tls.connect({ host, port, servername: host });
    let buf = "", waiter = null;
    const timer = setTimeout(() => fail(new Error("SMTP timeout")), timeoutMs);
    function fail(e) { clearTimeout(timer); sock.destroy(); reject(e); }
    const reply = () => new Promise((res) => { waiter = res; drain(); });
    function drain() {
      if (!waiter) return;
      const lines = buf.split("\r\n");
      for (let i = 0; i < lines.length - 1; i++) {
        if (/^\d{3} /.test(lines[i])) {
          const text = lines.slice(0, i + 1).join("\n");
          buf = lines.slice(i + 1).join("\r\n");
          const w = waiter; waiter = null;
          w({ code: Number(lines[i].slice(0, 3)), text });
          return;
        }
      }
    }
    sock.on("data", (d) => { buf += d.toString("utf8"); drain(); });
    sock.on("error", fail);
    async function cmd(line, ok) {
      if (line != null) sock.write(line + "\r\n");
      const r = await reply();
      if (!ok.includes(r.code)) {
        const shown = /^AUTH|^[A-Za-z0-9+/=]+$/.test(line || "") ? "(auth step)" : line;
        throw new Error(`SMTP ${r.code} after ${shown}: ${r.text.slice(0, 200)}`);
      }
    }
    sock.once("secureConnect", async () => {
      try {
        await cmd(null, [220]);
        await cmd("EHLO " + (from.split("@")[1] || "localhost"), [250]);
        await cmd("AUTH LOGIN", [334]);
        await cmd(b64(user), [334]);
        await cmd(b64(pass), [235]);
        await cmd(`MAIL FROM:<${noCRLF(from)}>`, [250]);
        await cmd(`RCPT TO:<${noCRLF(to)}>`, [250, 251]);
        await cmd("DATA", [354]);
        await cmd(message + "\r\n.", [250]);
        sock.write("QUIT\r\n");
        clearTimeout(timer); sock.end(); resolve();
      } catch (e) { fail(e); }
    });
  });
}

module.exports = { sendMail, mailConfigured };
