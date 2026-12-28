#!/bin/sh
set -eu
for suite in candidate daily outbox; do
 HMK_TEMP=1 node server/local.mjs &
 pid=$!
 trap 'kill "$pid" 2>/dev/null || true' EXIT
 sleep 1
 kill -0 "$pid"
 python3 -Bu "tests/$suite.py"
 kill "$pid"
 wait "$pid" || true
 trap - EXIT
done
