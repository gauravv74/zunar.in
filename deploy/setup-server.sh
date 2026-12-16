#!/usr/bin/env bash
# One-time setup of a fresh Ubuntu Oracle instance for zunar.in.
# Usage on the server:  sudo bash setup-server.sh
set -euo pipefail
REPO=https://github.com/gauravv74/zunar.in.git

apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get install -y nginx git certbot python3-certbot-nginx iptables-persistent

# Oracle's Ubuntu image blocks 80/443 in iptables; open them
for p in 80 443; do
  iptables -C INPUT -p tcp --dport $p -j ACCEPT 2>/dev/null || iptables -I INPUT 6 -m state --state NEW -p tcp --dport $p -j ACCEPT
done
netfilter-persistent save

# Code
if [ ! -d /var/www/zunar/.git ]; then
  git clone "$REPO" /var/www/zunar
fi
chown -R ubuntu:ubuntu /var/www/zunar
git config --system --add safe.directory /var/www/zunar

# nginx
cp /var/www/zunar/deploy/nginx-zunar.conf /etc/nginx/sites-available/zunar
ln -sf /etc/nginx/sites-available/zunar /etc/nginx/sites-enabled/zunar
rm -f /etc/nginx/sites-enabled/default
chmod o+x /var/www
nginx -t && systemctl reload nginx

# Auto-deploy: check GitHub every minute
install -m 755 /var/www/zunar/deploy/zunar-deploy.sh /usr/local/bin/zunar-deploy
cat > /etc/systemd/system/zunar-deploy.service <<'EOF'
[Unit]
Description=Pull latest zunar.in from GitHub
[Service]
Type=oneshot
User=ubuntu
ExecStart=/usr/local/bin/zunar-deploy
EOF
cat > /etc/systemd/system/zunar-deploy.timer <<'EOF'
[Unit]
Description=Check GitHub for zunar.in updates every minute
[Timer]
OnBootSec=1min
OnUnitActiveSec=1min
[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload
systemctl enable --now zunar-deploy.timer

echo "Done. After DNS points here, run:"
echo "  sudo certbot --nginx -d zunar.in -d www.zunar.in --redirect"
