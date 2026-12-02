/**
 * In a release build an error nobody caught in Nuzzle's own code reaches React Native's fatal handler,
 * which ends the app. The App Store crash reports for 1.1.1 were all this, a few seconds after iPhone
 * started Nuzzle in the background (for Siri, the Watch or a widget). The feeds are saved as they are
 * logged, so carry on instead; errors while drawing a screen show the ErrorBoundary in the root layout.
 * Imported first in the root layout so it is in place before anything else runs.
 */
type ErrorUtilsLike = { setGlobalHandler(handler: (error: unknown, isFatal?: boolean) => void): void };

const errorUtils = (globalThis as { ErrorUtils?: ErrorUtilsLike }).ErrorUtils;
if (errorUtils && !__DEV__) {
  errorUtils.setGlobalHandler((error) => console.error(error));
}

export {};
