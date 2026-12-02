#!/bin/bash
# NGI Presentation - Mac launcher. Double-click this file.
# Same job as START PRESENTATION.bat on Windows.
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE" || exit 1
PORT=4174
URL="http://127.0.0.1:$PORT"

# The Mac's own default browser.
open_browser() { open "$URL"; }

# First start from the folder: put an "NGI Presentation" icon on the Desktop.
# (The icon starts this file with --from-shortcut, so it skips this step.)
if [ "$1" != "--from-shortcut" ] && [ -d "$HOME/Desktop" ]; then
  ICON="$HOME/Desktop/NGI Presentation.command"
  printf '#!/bin/bash\nexec "%s/START PRESENTATION.command" --from-shortcut\n' "$HERE" > "$ICON"
  chmod +x "$ICON"
fi

# Already running? Just open the browser.
if lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  open_browser
  exit 0
fi

# Files that came out of a zip are marked "downloaded" and lose their run
# permission. Clear both, so the bundled Node can start.
xattr -dr com.apple.quarantine . 2>/dev/null
chmod +x runtime-mac/arm64/node runtime-mac/x64/node 2>/dev/null

# Pick the bundled Node for this Mac (Apple chip or Intel); fall back to an
# installed one.
case "$(uname -m)" in
  arm64) NODE="runtime-mac/arm64/node" ;;
  *)     NODE="runtime-mac/x64/node" ;;
esac
if ! "$NODE" -v >/dev/null 2>&1; then
  NODE="$(command -v node)"
fi
if [ -z "$NODE" ]; then
  echo
  echo "  Could not start Node on this Mac."
  echo "  Install Node from https://nodejs.org and double-click this file again."
  read -r -p "  Press Return to close."
  exit 1
fi

clear
echo
echo "  NGI Presentation is starting..."
echo "  The browser will open by itself."
echo
echo "  KEEP THIS WINDOW OPEN while presenting."
echo "  Close it to stop the presentation."
echo

( sleep 3; open_browser ) &
"$NODE" backend/src/server.js

echo
read -r -p "  The presentation stopped. Press Return to close."
