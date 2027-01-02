// app.json holds every setting. This file changes two of them, and only for scripts/iphone.sh.
//
// A free Apple team can put the app on its owner's iPhone, but Xcode refuses to sign it with push messages or
// time-sensitive alerts. The timer needs neither: its alerts are made on the phone. Without "time-sensitive"
// they stay quiet while a Focus is on.
// The address is another one too, so that a free team never claims the one the stores will use.
const { withEntitlementsPlist } = require("expo/config-plugins");

const REFUSED = ["aps-environment", "com.apple.developer.usernotifications.time-sensitive"];

module.exports = ({ config }) => {
  const id = process.env.IPHONE_APP_ID, team = process.env.IPHONE_TEAM;
  if (!id || !team) return config;
  const { entitlements, ...ios } = config.ios;
  // Plugins run from the last to the first, so this one goes first in the list to have the last word.
  const plain = (c) => withEntitlementsPlist(c, (m) => { for (const key of REFUSED) delete m.modResults[key]; return m; });
  return { ...config, ios: { ...ios, bundleIdentifier: id, appleTeamId: team }, plugins: [plain, ...config.plugins] };
};
