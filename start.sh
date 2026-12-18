#!/usr/bin/env sh
# torlink-hu indító (Linux/macOS). Első indításkor telepíti a torlnk-et.
cd "$(dirname "$0")" || exit 1
[ -d node_modules/torlnk ] || node scripts/setup.mjs || exit 1
exec node server.mjs --open "$@"
