# Nuzzle: QA ledger

## Before round 1 (lessons from the Swift apps)
- **Landscape:** allowed (orientation "default"). Side safe areas and a 640 point readable width were already in.
- **Double page:** on a window at least 700 wide and 500 tall (the unfolded Duo), the timer and side buttons sit on the left page and today's feeds on the right; each row opens the feed to edit. Uses existing strings only.
- **Checks:** types and 266 logic tests pass; no dashes in app text. `npx expo lint` needs an ESLint upgrade first (an unfinished lint setup is in the working tree and wasn't touched).
- **Checked on the unfolded Duo:** the double page shows. Evidence: `first-users/evidence/duo-open-double-page.png`. Test builds skip app icon compilation, because the untracked watch icon set is empty.

## Run 1: non-native, breaker, skeptic (Duo)
All three reached first success in 3 to 8 actions. No freeze; a running feed survived a force quit. Problems: the Undo snackbar's space vanished when it went, so a late Undo tap opened the Log sheet; removing a baby had no confirm; Settings had no privacy link.

## Fix pass 1
- **Snackbar:** on Home it floats above the side buttons instead of pushing the layout, so nothing moves under a thumb when it goes.
- **Remove this baby:** asks "Remove this baby?" with the baby's name and Cancel, in all 9 languages.
- **Privacy:** a Privacy row in Settings opens the privacy policy.

## Run 1: impatient and mobile (17e)
Both reached first success: impatient in 9 taps, mobile in 8 (5 is the minimum). Nothing moved under the thumb when the snackbar went. Problems: on a phone on its side the running timer was cut off behind Done and "Discard this feed" couldn't be reached; "+ Log something" was the brightest thing on an empty Home and has no breastfeed in it; Add made a nameless second baby; the keyboard was light on the night look.

## Fix pass 2
- **Phone on its side:** Home sits side by side: the timer and Discard on the left, Done and the side buttons on the right.
- **Empty Home:** "+ Log something" is quiet until the first feed, so Left and Right are the first thing to tap.
- **Another baby:** asks for the baby's name first (iPhone).
- **Keyboard:** dark on the night look, everywhere you type.
- **Titles:** fit beside the folded Duo's camera strip ("Backup and sharing").
- **Feed editor:** a saved feed shows its start time, not "Now".
- **Summary:** Nursing time rounds like the feed list, so a short feed isn't "1 min" in one place and "0m" in another.
- **By design:** no snackbar when a feed starts (Discard is the way out); the reminder question is in setup, so the card after the first feed rarely shows.

## Run 2: mobile (17e)
First success in 9 actions. All seven checks passed, landscape included. Undo after Discard was missed twice because the 6 s snackbar had gone.

## Fix pass 3
- **Undo:** a message with Undo stays 10 s instead of 6.
- **Setup:** the keyboard's return key says Next and moves on.
- **Wording:** "A gentle rhythm for your baby's age. You can change it any time." and "Last 7 days, averaged over 3 days with feeds", in all 9 languages.

## Judge (round 2)
Needs round 3: confirm Undo timing, the return key, landscape Undo, an empty baby name, and late taps on the folded Duo (`judge.md`).

## Fix pass 4
- **Another baby:** Add with an empty name adds nothing.

## Run 3: breaker (17e and Duo folded)
Seven of nine checks passed. Left open: a late tap where Undo was opens the harmless Log sheet on the folded Duo; a tap right after the Log sheet closes is lost during its fade; a dark blank screen of 4 to 8 s at cold launch on the simulator, to check on a phone.

## 6 Dec 2026: master plan fixes (1.2.0)
- **Pricing:** Plus is now monthly (US $1.99, `com.philipnader.nuzzle.plus.monthly` / `plus_monthly`) or yearly (US $14.99 with a free week, `com.philipnader.nuzzle.plus.yearly` / `plus_yearly`). Lifetime is no longer sold; `…plus.lifetime` / `plus_lifetime` still unlocks Plus. `PLUS_FREE_FOR_EVERYONE` is gone.
- **Existing installs keep Plus free:** the marker is the saved settings row (every version since Plus saves it on first launch) or any saved feed or entry. Such a phone gets `plus.keptFree`, and `plus.pricing = 2` records that the choice was made, so it is made once. A new install saves `pricing = 2` with no Plus at its first launch. Delete all my data keeps `plus`.
- **Paywall:** yearly (default) and monthly, store prices with US fallbacks, "Free for 7 days, then $14.99 a year.", renews automatically and how to cancel by the button, Restore, Terms of use and Privacy. Offered by itself once, a day or more after install, after 3 things are logged, never in the first session or while a feed runs (same code on both platforms).
- **Rating prompt:** only exactly at a logged milestone (5, 20, 50, ...), never in the first session or first 3 days, at most every 120 days and only for a new milestone.
- **Delete all my data** in Settings with a confirm: clears SQLite, sync progress, the online backup (nothing is deleted if it can't be reached), reminders and notices; the widget, lock screen timer, Watch and Siri follow the empty state; back to the welcome.
- **Settings links:** Privacy, Terms of use, Support, Email us (address shown), Website. New `site/terms/`. The app now links the GitHub Pages site (`philipn1-sketch.github.io/Nuzzle`), which deploys from `site/` on push; the old quickquote-apps.web.app copy has no terms page.
- **Watch:** complication and Smart Stack widget (`targets/watch-widget`, free); the Watch shows a feed started or finished on it straight away, keeps it across launches and sends it when the phone is near; the phone takes each tap once by its time and tells the Watch which it has (`watchAt`). Every Watch string is in all 10 languages (`scripts/watch-strings.js`). Watch assets and Info.plist committed.
- **EAS:** `phone` and `simulator` profiles, `channel` on production, `updates.url` from the existing project id, expo-updates with the fingerprint runtime.
- **Lint:** ESLint set up; React Compiler only rules are off (the app doesn't use it).
- **Not done:** Android home screen widget (separate job).

## Submission checklist
Copied from SUBMISSION_CHECKLIST.md on 6 Dec 2026. [x] only when checked in this repo; [P] items are Philip's.

### 1. Accounts
- [ ] [P] Apple Developer Program active, latest Program License Agreement accepted.
- [ ] [P] Apple Paid Applications agreement, tax and bank.
- [ ] [P] Apple EU trader status.
- [ ] [P] Google Play developer account verified.
- [ ] [P] Google Play payments profile and merchant account.
- [ ] [P] Personal Play account closed test (12 testers, 14 days), if it applies.
- [ ] Keys for no login uploads (not checkable from the repo).

### 2. Names and ids
- [x] App name "Nuzzle", under 30 characters.
- [ ] iPhone bundle id `au.quietcove.<app>`: Nuzzle is live as `com.philipnader.nuzzle`, which can't change. Left as is.
- [x] Android package `au.com.quickquote.nuzzle`.
- [ ] Apple SKU: not in the repo.
- [x] Expo project linked, `updates.url` set, remote build numbers with auto increment.
- [ ] [P] App records exist (app is live; nothing to do).
- [ ] Publisher name matches on both stores: not checkable from the repo.

### 3. Pages
- [x] Privacy policy, including what Delete all my data removes.
- [x] Terms of use (`site/terms/`, links Apple's EULA). Live after the next push deploys Pages.
- [x] Support page with a working email.
- [x] Marketing page (`site/index.html`).
- [x] All four linked from Settings.
- [x] No accounts, so no account deletion page (the family backup can be deleted in the app and by email).

### 4. Listing text
- [ ] Listing text is done by another agent (repo `docs/appstore/listing.md` is out of step with ASC per the audit). Store URLs should move to the GitHub Pages links in `src/config.ts`.

### 5. Graphics
- [ ] Not checked in this pass (audit: 6.1 inch, Duo, Play tablets and watch shots in other languages missing).
- [ ] A paywall screenshot for each subscription, for App Review (the paywall changed).

### 6. Questionnaires and declarations
- [ ] [P]/console: App Privacy, age rating, content rights, Play app content.
- [x] `ITSAppUsesNonExemptEncryption` false in app.json.
- [ ] Privacy manifest: not checked in this pass.

### 7. Subscriptions
- [ ] Apple: add `com.philipnader.nuzzle.plus.yearly` (US $14.99, one week free intro offer) to the group with the monthly; move monthly to US $1.99 for new subscribers; retire lifetime; localised names.
- [ ] Google: add `plus_yearly` with a yearly base plan and a free week offer; monthly base plan US $1.99; deactivate `plus_lifetime` for sale.
- [ ] Prices for all countries.
- [x] Paywall shows price, trial, price after, renews automatically, how to cancel, Restore, Terms and Privacy.
- [ ] Sandbox and licence tester run: buy, restore, cancel, trial.

### 8. The build
- [ ] Xcode 26 / iOS 26 SDK: EAS image, not checked here.
- [ ] Android API 36: not checked here.
- [ ] Launch screen: generated by Expo, not checked here.
- [x] Version 1.2.0 on both platforms (one `expo.version`); build numbers come from EAS.
- [x] Notification reason strings: none needed on iPhone; Android channel names translated.
- [x] No debug screens or placeholder text found in changed screens.
- [x] Works offline (data on the phone; backup says when it can't be reached).
- [x] Wide layouts: double page at 700 x 500 and sideways (earlier QA rounds).
- [x] First users QA report exists (`qa/first-users/report.md`), before this pass.
- [ ] Run on a simulator or phone after this pass: not done (see report).
- [ ] [P] TestFlight and Play internal install.

### 8b. Apple Watch
- [x] Watch bundle id `com.philipnader.nuzzle.watch`; `WKCompanionAppBundleIdentifier` set by expo-apple-targets.
- [x] Watch icon from `assets/icon.png`, committed.
- [ ] watchOS 26 SDK: EAS image, not checked here.
- [x] Main action works without the phone and syncs both ways (code; not yet tried on a watch).
- [x] Complication and Smart Stack widget.
- [x] Plus follows the phone (nothing on the Watch is behind Plus).
- [x] Every string translated.
- [ ] Watch screenshots in every language.
- [ ] Tested on a watch simulator or real watch.

### 9. Release settings
- [ ] [P] Countries, price free, manual release, phased release on, Play rollout.

### 10. Submit
- [ ] Everything above ticked.
- [ ] [P] Philip says yes, then Submit.
