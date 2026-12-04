# Nuzzle: first users report

**Devices:** iPhone 17e (portrait and landscape), and iPhone Duo folded (466 × 678) and unfolded (951 × 669, double page). **Branch:** `qa/first-users-fixes`.

## Scoreboard: first success (start a feed, then Done)
| Persona | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| Impatient | yes, 9 taps (17e) | | |
| Skeptic | yes, 6 (Duo folded) | | |
| Mobile | yes, 8 (17e) | yes, 9, all 7 checks passed (17e) | |
| Non-native | yes, 8 (Duo unfolded) | | |
| Breaker | yes, 3 (Duo) | | 7 of 9 targeted checks passed |

## What changed
- **Duo and wide windows:** fills the unfolded Duo and turns sideways. On a wide window the timer and side buttons sit on the left and today's feeds on the right.
- **Phone on its side:** the timer and Discard on the left, Done and the sides on the right; before, the timer was cut off and Discard couldn't be reached.
- **Safer:** the Undo snackbar floats instead of pushing Home about, and stays 10 s. Removing a baby asks first. A new baby is named first; an empty name adds nothing.
- **Clearer:** "+ Log something" is quiet until the first feed. Titles fit beside the folded Duo's camera strip. The editor shows a saved feed's time. Nursing time rounds like the feed list. A dark keyboard at night. The setup return key moves on.
- **Plainer:** "A gentle rhythm for your baby's age", "averaged over 3 days with feeds", in all 9 languages. Privacy is in Settings.

## Needs a human (Philip)
1. **Cold launch:** a blank screen of 4 to 10 s on the simulator's release build. Time it on a real phone.
2. **Privacy page:** opens a bright white page at night, and it is hosted on a quickquote address.
3. **Icons:** the test builds skipped app icons, because the watch icon set in your work in progress is empty.
4. **"Her":** the app calls the baby "her" ("She woke up"). One tester read that as an assumption. Your call.
5. **Reminder prompt:** iOS asks for notifications in setup, before the first feed.

## Minor, left open
- A late tap where Undo was opens the Log sheet on the folded Duo (nothing is lost).
- A tap right after the Log sheet closes is lost during its fade.
- The snackbar overlaps "+ Log something" by a few points.
- A 10 second feed saves as "1 min"; side times may not add up to the total by a minute.
- "Next feed" still shows with reminders off.
- No snackbar when a feed starts (by design: Discard is the way out).
