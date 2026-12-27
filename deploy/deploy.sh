#!/bin/bash
# Publica na VPS: monta a imagem no Mac (linux/amd64), envia por SSH e recria o contêiner.
# Uso: deploy/deploy.sh, de uma cópia fora do HD exFAT.
# Volta: na VPS, docker tag quitanda:anterior quitanda:1 e recriar com o mesmo docker run.
set -euo pipefail
cd "$(dirname "$0")/.."
N=quitanda; MEM=384m
HOST=${VPS_HOST:-root@77.216.203.35}; KEY=${VPS_KEY:-$HOME/.ssh/nexodesk-vps}; SSH="ssh -i $KEY -o BatchMode=yes"
find . -path ./node_modules -prune -o -path ./.next -prune -o -type d -exec chmod 755 {} + -o -type f -exec chmod 644 {} +
chmod +x deploy/deploy.sh
docker buildx build --pull=false --platform linux/amd64 -t "$N:1" --load .
docker save "$N:1" | gzip | $SSH "$HOST" "docker tag $N:1 $N:anterior 2>/dev/null || true; gunzip | docker load"
$SSH "$HOST" "set -e
  docker rm -f $N >/dev/null 2>&1 || true
  docker run -d --name $N --restart unless-stopped --env-file /opt/$N/.env --network supabase_supabase_default --memory $MEM --cpus 0.5 --read-only -v /opt/$N/dados:/dados --tmpfs /tmp:size=64m --cap-drop ALL --security-opt no-new-privileges $N:1 >/dev/null
  docker network connect easypanel $N
  for i in \$(seq 1 20); do sleep 2; docker exec $N wget -qO- http://127.0.0.1:3000/healthz && break; done; echo"
scp -q -i "$KEY" -o BatchMode=yes "deploy/zz-$N.yaml" "$HOST:/etc/easypanel/traefik/config/zz-$N.yaml"
