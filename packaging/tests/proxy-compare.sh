#!/usr/bin/env bash
# Run as an unprivileged user in a private network namespace, in a fresh test directory.
set -euo pipefail
test "$(id -u)" != 0
test -z "$(ip route show)"
test ! -e cert.pem && test ! -e key.pem || exit 1
test "$(ip -o link show | cut -d: -f2)" = " lo"
test -x pkgs/usr/sbin/nginx && test -x pkgs/usr/bin/caddy
umask 077
export HOME=$PWD XDG_DATA_HOME=$PWD/data XDG_CONFIG_HOME=$PWD/config
nginx=$PWD/pkgs/usr/sbin/nginx
caddy=$PWD/pkgs/usr/bin/caddy
mkdir a b
echo primary >a/index.html
echo fallback >b/index.html
pids=()
cleanup(){
 for pid in "${pids[@]}";do kill "$pid" 2>/dev/null || true;done
 wait || true
}
trap cleanup EXIT
for spec in a:17001 b:17002; do
 python3 -m http.server "${spec#*:}" --bind 127.0.0.1 --directory "${spec%:*}" >"$spec.log" 2>&1 &
 pids+=("$!")
done
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj /CN=app.test -addext subjectAltName=DNS:app.test -keyout key.pem -out cert.pem 2>openssl.log
probe(){
 for i in {1..50};do
  if [[ "$(curl --noproxy '*' -fsS --max-time 2 --cacert cert.pem --resolve "app.test:$1:127.0.0.1" "https://app.test:$1/" 2>/dev/null || true)" == "$2" ]];then return 0;fi
  sleep .1
 done
 echo "Failed to get $2 on $1" >&2
 exit 1
}
cat > nginx.conf <<'CONF'
worker_processes 1;
pid nginx.pid;
error_log stderr;
events {}
http {
 access_log off;
 client_body_temp_path body;
 proxy_temp_path proxy;
 fastcgi_temp_path fastcgi;
 scgi_temp_path scgi;
 uwsgi_temp_path uwsgi;
 server {
  listen 127.0.0.1:17443 ssl;
  server_name app.test;
  ssl_certificate cert.pem;
  ssl_certificate_key key.pem;
  location / {proxy_pass http://127.0.0.1:17001;}
 }
}
CONF
ng=("$nginx" -p "$PWD/" -e stderr -c nginx.conf)
"${ng[@]}" -t
"${ng[@]}" -g 'daemon off;' >nginx.log 2>&1 &
pids+=("$!")
probe 17443 primary
cp nginx.conf good
echo 'invalid;' >>nginx.conf
if "${ng[@]}" -t 2>invalid.log;then exit 1;fi
probe 17443 primary
sed 's/17001/17002/' good > nginx.conf
"${ng[@]}" -t && "${ng[@]}" -s reload
probe 17443 fallback
cp good nginx.conf
"${ng[@]}" -t && "${ng[@]}" -s reload
probe 17443 primary
echo "nginx: TLS, invalid config, reload and rollback OK"
cat > Caddyfile <<'CONF'
{
 auto_https off
}
https://app.test:18443 {
 bind 127.0.0.1
 tls cert.pem key.pem
 reverse_proxy 127.0.0.1:17001
}
CONF
"$caddy" fmt --overwrite Caddyfile
"$caddy" validate --config Caddyfile >validate.log 2>&1
"$caddy" run --config Caddyfile >caddy.log 2>&1 &
pids+=("$!")
probe 18443 primary
cp Caddyfile good
echo 'invalid {' >> Caddyfile
if "$caddy" validate --config Caddyfile 2>invalid.log;then exit 1;fi
probe 18443 primary
sed 's/17001/17002/' good > Caddyfile
"$caddy" reload --config Caddyfile
probe 18443 fallback
cp good Caddyfile
"$caddy" reload --config Caddyfile
probe 18443 primary
echo "Caddy: TLS, invalid config, reload and rollback OK"
"$caddy" list-modules > modules
grep '^dns.providers' modules || echo 'No DNS providers in Caddy'
