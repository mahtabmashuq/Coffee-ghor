#!/bin/bash
# Puts the app on your own iPhone, from a Mac with Xcode and a free Apple team. No App Store, no paid account.
#
#   IPHONE_TEAM=<team id> IPHONE_APP_ID=com.yourname.coffeeghor bash scripts/iphone.sh
#
# The iPhone: connected, unlocked, trusting this Mac, Developer Mode on. With more than one, add IPHONE=<its identifier>.
# A free team's signature lasts 7 days. Run this again to renew it: what you saved in the app stays.
set -euo pipefail
cd "$(dirname "$0")/.."
stop() { echo "STOPPED: $*" >&2; exit 1; }

[ "$(uname)" = Darwin ] || stop "this needs a Mac."
: "${IPHONE_TEAM:?the id of your Apple team, 10 letters and digits}" "${IPHONE_APP_ID:?an address of your own, like com.yourname.coffeeghor}"
export IPHONE_TEAM IPHONE_APP_ID EXPO_NO_TELEMETRY=1
[ "$IPHONE_APP_ID" != com.coffeeghor.app ] || stop "com.coffeeghor.app is kept for the App Store. Choose another IPHONE_APP_ID."
case "$PWD" in *" "*) stop "the path to this folder has a space in it, and iPhone builds can break on that. Move it: $PWD";; esac
for tool in node npm pod xcodebuild; do command -v "$tool" >/dev/null || stop "$tool is not installed."; done

log=$(mktemp -d)
echo "Logs: $log"
run() { # run <name> <command...>: quiet unless it fails
  local name=$1; shift
  echo "$name..."
  "$@" > "$log/$name.log" 2>&1 || { grep -E "(^|[: ])(fatal )?error:|^\[!\]" "$log/$name.log" | sort -u | head -12; tail -25 "$log/$name.log"; stop "$name failed. All of it: $log/$name.log"; }
}

# The phone first: no use building for ten minutes without one.
if [ -z "${IPHONE:-}" ]; then
  xcrun devicectl list devices --json-output "$log/devices.json" > /dev/null
  IPHONE=$(node -e '
    const all = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).result.devices;
    const phones = all.filter((d) => d.hardwareProperties?.deviceType === "iPhone" && d.hardwareProperties?.reality !== "virtual" && d.connectionProperties?.pairingState === "paired" && d.connectionProperties?.tunnelState !== "unavailable");
    if (phones.length !== 1) { console.error(phones.length ? "More than one iPhone:" : "No iPhone found. Connect it, unlock it and tap Trust."); for (const d of phones) console.error(" ", d.hardwareProperties.udid, d.deviceProperties?.name); process.exit(1); }
    console.log(phones[0].hardwareProperties.udid)' "$log/devices.json") || stop "no single iPhone to install on."
fi

run packages npm ci --no-audit --no-fund
cp package.json "$log/package.json" # the next step rewrites two lines of it
run project npx expo prebuild --platform ios --no-install --clean
cp "$log/package.json" package.json
run pods pod install --project-directory=ios
workspace=$(ls -d ios/*.xcworkspace | head -1); scheme=$(basename "$workspace" .xcworkspace)
run build xcodebuild -workspace "$workspace" -scheme "$scheme" -configuration Release -destination "id=$IPHONE" -destination-timeout 60 \
  -derivedDataPath ios/build -allowProvisioningUpdates -allowProvisioningDeviceRegistration COMPILER_INDEX_STORE_ENABLE=NO build
app=ios/build/Build/Products/Release-iphoneos/$scheme.app
[ -f "$app/main.jsbundle" ] || stop "the build has no app code in it: $app"
run install xcrun devicectl device install app --device "$IPHONE" "$app"
echo "Installed. The signature ends: $(security cms -D -i "$app/embedded.mobileprovision" 2>/dev/null | plutil -extract ExpirationDate raw - 2>/dev/null || echo "in about 7 days")"
xcrun devicectl device process launch --device "$IPHONE" "$IPHONE_APP_ID" > "$log/open.log" 2>&1 && echo "Opened." ||
  echo "Installed, but it did not open. Unlock the phone and tap the icon. If iOS says the developer is not trusted: Settings, General, VPN & Device Management."
