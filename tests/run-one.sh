#!/bin/sh
set -eu
HMK_TEMP=1 node server/local.mjs &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$pid"
python3 -Bu "tests/$1.py"
