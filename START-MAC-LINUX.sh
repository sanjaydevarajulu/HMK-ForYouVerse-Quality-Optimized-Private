#!/bin/sh
set -eu
cd "$(dirname "$0")"
node ops/build.mjs local
echo "Open http://127.0.0.1:3131/play/ after the rehearsal starts."
exec node server/local.mjs
