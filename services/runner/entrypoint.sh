#!/bin/sh
set -eu
for lang in c python ocaml; do
  if ! docker image inspect "algoarena-$lang:latest" >/dev/null 2>&1; then
    echo "[runner] construction du bac à sable $lang..."
    docker build -t "algoarena-$lang:latest" "/sandboxes/$lang"
  fi
done
exec node dist/index.js
