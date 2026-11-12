#!/bin/zsh
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 20 or later is needed. See README.md."; read -r "reply?Press Return to close."; exit 1
fi
echo "Open http://localhost:4180 in your browser. Leave this window open while playing. Press Control+C to stop."
node server.mjs
