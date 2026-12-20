#!/usr/bin/env python3
"""Deploy Wenxin Anju static site to Tencent Cloud via SSH/SFTP."""

from __future__ import annotations

import io
import os
import stat
import sys
import tarfile
from pathlib import Path

import paramiko

HOST = "81.70.206.197"
USER = "ubuntu"
PASSWORD = os.environ.get("WXA_SSH_PASSWORD", "")
REMOTE_APP = "/var/www/wenxin-anju"
REMOTE_TMP = "/tmp/wenxin-anju-dist.tar.gz"
LOCAL_DIST = Path(__file__).resolve().parents[1] / "dist"

NGINX_CONF = """
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;

    root /var/www/wenxin-anju;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \\.(js|css|png|jpg|jpeg|gif|svg|ico|webp|woff2?)$ {
        expires 7d;
        add_header Cache-Control "public";
        try_files $uri =404;
    }
}
""".strip()


def run(client: paramiko.SSHClient, cmd: str, check: bool = True) -> tuple[int, str, str]:
    print(f"$ {cmd}")
    stdin, stdout, stderr = client.exec_command(cmd, get_pty=True)
    out = stdout.read().decode("utf-8", "ignore")
    err = stderr.read().decode("utf-8", "ignore")
    code = stdout.channel.recv_exit_status()
    if out.strip():
        print(out.strip())
    if err.strip():
        print(err.strip())
    if check and code != 0:
        raise RuntimeError(f"command failed ({code}): {cmd}\n{out}\n{err}")
    return code, out, err


def sudo(client: paramiko.SSHClient, cmd: str, check: bool = True) -> tuple[int, str, str]:
    # Prefer passwordless sudo; fall back to -S
    code, out, err = run(client, f"sudo -n {cmd}", check=False)
    if code == 0:
        return code, out, err
    wrapped = f"echo {PASSWORD!r} | sudo -S -p '' {cmd}"
    return run(client, wrapped, check=check)


def make_tarball() -> bytes:
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as tar:
        for path in LOCAL_DIST.rglob("*"):
            if path.is_file():
                arcname = path.relative_to(LOCAL_DIST).as_posix()
                tar.add(path, arcname=arcname)
    return buf.getvalue()


def main() -> int:
    if not PASSWORD:
        print("Missing WXA_SSH_PASSWORD", file=sys.stderr)
        return 1
    if not LOCAL_DIST.exists():
        print(f"Missing dist: {LOCAL_DIST}", file=sys.stderr)
        return 1

    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(
        HOST,
        username=USER,
        password=PASSWORD,
        timeout=20,
        allow_agent=False,
        look_for_keys=False,
    )

    print("Connected. Preparing packages...")
    sudo(
        client,
        "DEBIAN_FRONTEND=noninteractive apt-get update -y",
        check=False,
    )
    sudo(
        client,
        "DEBIAN_FRONTEND=noninteractive apt-get install -y nginx",
    )

    print("Uploading dist tarball...")
    data = make_tarball()
    sftp = client.open_sftp()
    with sftp.file(REMOTE_TMP, "wb") as f:
        f.write(data)
    sftp.close()

    sudo(client, f"mkdir -p {REMOTE_APP}")
    sudo(client, f"rm -rf {REMOTE_APP}/*")
    sudo(client, f"tar -xzf {REMOTE_TMP} -C {REMOTE_APP}")
    sudo(client, f"chown -R www-data:www-data {REMOTE_APP}")

    conf_path = "/tmp/wenxin-anju.conf"
    sftp = client.open_sftp()
    with sftp.file(conf_path, "w") as f:
        f.write(NGINX_CONF + "\n")
    sftp.close()

    sudo(client, f"cp {conf_path} /etc/nginx/sites-available/wenxin-anju")
    sudo(client, "rm -f /etc/nginx/sites-enabled/default")
    sudo(
        client,
        "ln -sfn /etc/nginx/sites-available/wenxin-anju /etc/nginx/sites-enabled/wenxin-anju",
    )
    run(client, "sudo nginx -t")
    sudo(client, "systemctl enable nginx")
    sudo(client, "systemctl restart nginx")

    # Local firewall if present
    sudo(client, "ufw allow 80/tcp", check=False)
    sudo(client, "ufw allow OpenSSH", check=False)
    sudo(client, "ufw --force enable", check=False)

    code, out, _ = run(
        client,
        "curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/",
        check=False,
    )
    print(f"Local HTTP status: {out.strip()}")
    client.close()
    print("Deploy finished.")
    return 0 if out.strip() == "200" else 2


if __name__ == "__main__":
    raise SystemExit(main())
