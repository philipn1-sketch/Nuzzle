# First users QA: all 8 apps

**Devices:** iPhone 17e (portrait and landscape), and iPhone Duo folded (466 × 678), unfolded (951 × 669). Half open was not tested on its own: iOS shows one of the two screens, so it is covered by folded or unfolded.
**How:** five first-time personas per app: impatient, skeptic, mobile (one handed), non-native and breaker. Fixes followed, then an independent judge, and round 2 or 3 where the judge asked.
**Where:** every fix is on a `qa/first-users-fixes` branch in each app's repo. Nothing is merged, nothing is pushed, and App Store Connect was not touched. Each app has its own `qa/first-users/report.md` and `qa/ledger.md`.

## Scoreboard

| App | First success, all 5 personas | Rounds | Worst thing found, now fixed |
|---|---|---|---|
| Workout Streak | yes | 2 | A test build blocked the non-native run; it passed after the rebuild |
| Rosary | yes | 3 | The Pro offer could cover the first prayed day |
| Novena | yes | 3 | "Pray day 1" froze on the unfolded Duo |
| Prayer Rope | yes | 2 | Landscape hid Close, Undo and the count on the prayer screen |
| Fasting Calendar | yes | 2 | A quick second tap on a day closed the sheet |
| Scripture Streak | yes | 2 | The Read button sat below the fold in landscape |
| Nuzzle | yes | 3 | Sideways, the running timer was cut off and Discard couldn't be reached |
| Moonday | yes | 2 | A double tap on Log period took the day back off |

## What changed everywhere
- **Duo and wide windows:** every app fills an unfolded Duo and turns sideways. At 700 × 500 points or more each shows a double page, with today on the left and the calendar, history or today's feeds on the right.
- **Landscape on a phone:** the main button stays on screen.
- **Safer:** removing a day asks first or offers Undo, and a double tap counts once.
- **Offers:** the Pro offer never covers a first success. It shows once, on a later visit.
- **Wording:** plainer English, and every new line is translated into every language the app ships.

## Needs a human (Philip)

### Across the apps
1. **App Store Connect subscription text (Rosary, Novena, Prayer Rope, Fasting):** it promises more than Pro gives, such as "your whole history and backup" or "30 novenas". Pro only adds widgets. Suggested: "Home Screen and Lock Screen widgets with ..." plus what each widget shows.
2. **Renewal wording (the same four):** Apple's sheet says "Accept Offer" and nothing about renewing. Testers asked whether it takes money. Suggested line above it: "7 days free, then $14.99 a year. Renews automatically; cancel any time in Settings."
3. **Price:** $14.99 a year for widgets only felt steep to one tester in several apps. Your call.
4. **Privacy pages and publisher name:**
   - The pages sit on quickquote-apps.web.app or philipn1-sketch.github.io.
   - They name QuickQuote Group and an admin@quick-quote.com.au contact.
   - For prayer, period and baby apps this made skeptics wary.
   - Move them to an app or company domain under the name you want users to see.
5. **Deleting data:** several policies say deleting the app erases everything, but the keychain copy survives. Change the wording or add "Delete all data".
6. **Blank launch screen:** 4 to 15 s in the simulator for Scripture, Nuzzle, Moonday and Novena. Time it on a real iPhone.
7. **Notification prompts:** most apps now say why before iOS asks. Check that the timing feels right on a device.

### Per app
- **Workout Streak:** support address and publisher name; terms link (Apple's EULA or your own); "Free. No ads, no subscriptions" only if that stays true.
- **Rosary:** Firebase should be named in the privacy policy (groups).
- **Novena:**
  - Christmas Novena: Coming up says to start 16 Dec, but only "Start today" exists. "Start on 16 Dec" is a small feature for you to decide on.
  - The privacy and terms content was not reviewed.
- **Prayer Rope:**
  - A caution beside the breathing advice.
  - "Mostly kept by monastics", "Trisagion Prayers" and "1×" puzzled testers.
  - Whether the big number shows the knot or the count.
  - Prostrations being set aside on Sundays and from Pascha to Pentecost.
- **Fasting Calendar:**
  - Mondays in the Nativity Fast show fish allowed; Greek and OCA practice is usually wine and oil. Please rule on it.
  - "Light fast", "Some allow", "My priest allows me" for Catholics.
  - Check that Open Settings lands on the app's own page on a real iPhone.
- **Scripture Streak:**
  - Licences: some eBible.org texts may be Creative Commons, not public domain.
  - The name is "Scripture" in places and "Scripture Streak" elsewhere.
  - The Pro sheet couldn't be seen in the simulator.
- **Nuzzle:**
  - The test builds skipped app icons, because the watch icon set in your work in progress is empty.
  - The app calls the baby "her"; one tester read that as an assumption.
  - iOS asks for notifications in setup, before the first feed.
  - The Privacy page is bright white at night.
- **Moonday:**
  - Settings says "Free week of Moonday Plus: 7 days left" before anyone starts a trial. Say plainly whether a charge follows.
  - Welcome offers Conceiving and Pregnant with no hint that they become Plus.
  - There's no export or "delete all my data", and backup only comes with partner sharing.
  - "Period coming" stays on when notifications are denied.
  - The App Store rating prompt came about 10 minutes after install.

## Per app detail
Each repo's `qa/first-users/report.md` has the scoreboard, what changed and minor items left open. Its `qa/ledger.md` has every run and fix pass in order.

| App | Repo | Branch |
|---|---|---|
| Workout Streak | ~/Developer/WorkoutStreak | qa/first-users-fixes |
| Rosary | ~/Developer/RosaryStreak | qa/first-users-fixes |
| Novena | ~/Developer/NovenaTracker | qa/first-users-fixes |
| Prayer Rope | ~/Developer/PrayerRope | qa/first-users-fixes |
| Fasting Calendar | ~/Developer/FastingCalendar | qa/first-users-fixes |
| Scripture Streak | ~/Developer/ScriptureStreak | qa/first-users-fixes |
| Nuzzle | ~/Nuzzle | qa/first-users-fixes |
| Moonday | ~/Moonday | qa/first-users-fixes |
