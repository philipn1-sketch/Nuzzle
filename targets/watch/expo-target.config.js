/** @type {import('@bacons/apple-targets/app.plugin').Config} */
module.exports = {
  type: 'watch',
  name: 'NuzzleWatch',
  displayName: 'Nuzzle',
  bundleIdentifier: '.watch',
  deploymentTarget: '10.0',
  icon: '../../assets/icon.png',
  frameworks: ['SwiftUI', 'WatchConnectivity', 'WidgetKit'],
  // shared with the complication, which shows what the Watch shows
  entitlements: {
    'com.apple.security.application-groups': ['group.com.quickquotegroup.nuzzle'],
  },
  colors: {
    $accent: { color: '#A8456A', darkColor: '#EBA3B9' },
  },
};
