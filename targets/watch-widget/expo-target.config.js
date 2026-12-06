/** @type {import('@bacons/apple-targets/app.plugin').Config} */
// The Watch complication and Smart Stack widget: the time since the last feed, or the feed being timed.
// Free for everyone. It reads what the Watch app shows from the app group they share.
module.exports = {
  type: 'watch-widget',
  name: 'NuzzleComplication',
  displayName: 'Nuzzle',
  bundleIdentifier: '.watch.complication',
  deploymentTarget: '10.0',
  frameworks: ['SwiftUI', 'WidgetKit'],
  entitlements: {
    'com.apple.security.application-groups': ['group.com.quickquotegroup.nuzzle'],
  },
  colors: {
    $accent: { color: '#A8456A', darkColor: '#EBA3B9' },
  },
};
