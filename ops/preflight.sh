#!/bin/sh
set -eu
npm test
node tests/valley.mjs
node tests/candidate.mjs
node ops/verify.mjs
echo 'Local preflight passed. Live release remains on hold.'
