# zunar.in

Website for **Zunar**, 3D printed sculptures, hand‑finished in India.

## Folder layout

```
site/                 the website (served as-is by nginx)
  index.html          homepage
  favicon.svg         Facet logo
deploy/
  setup-server.sh     one-time setup of the Oracle server
  nginx-zunar.conf    nginx site config
  zunar-deploy.sh     pulls new commits (runs every minute)
```

## How to update the live site

Edit files in `site/`, then:

```bash
git add .
git commit -m "Describe the change"
git push
```

The server checks GitHub every minute. Within about a minute of the push, https://zunar.in shows the change. No manual deploy step.

## Server

- Oracle Cloud server `earn-peerpays-prod` (130.210.25.204, shared with earn.peerpays.in), nginx, free SSL from Let's Encrypt (certbot renews it automatically).
- DNS (Hostinger): `A @ → 130.210.25.204` and `A www → 130.210.25.204`.
- Code lives at `/var/www/zunar` on the server.
- Deploy log: `journalctl -u zunar-deploy -n 20`
- Force a deploy now: `sudo systemctl start zunar-deploy`

## First-time server setup

```bash
scp deploy/setup-server.sh ubuntu@<SERVER_IP>:~
ssh ubuntu@<SERVER_IP> 'sudo bash setup-server.sh'
# after zunar.in and www point to <SERVER_IP>:
ssh ubuntu@<SERVER_IP> 'sudo certbot --nginx -d zunar.in -d www.zunar.in --redirect'
```

In Oracle Console also allow ingress TCP 80 and 443 in the instance subnet's security list.
