# Judge: first-users QA, rounds 1 and 2

**Verdict: needs round 3** (short, to confirm fixes; nothing severity 3 or 4 is known open).

## First success
All six runs reached it: breaker 3, skeptic 6, non-native 8, mobile 8, impatient 9, mobile run 2 9 actions. The ledger's counts match the reports.

## Fixes checked in code
- **Snackbar floats** (index.tsx: 0 height holder, absolute child): sound. Nothing moves when it goes. But it now draws over things: in run 2 shot 04 it covers the bottom of "+ Log something", and in landscape (08b) it overlaps the Settings pill. Severity 1 to 2.
- **10 s Undo** (ui.tsx): right. Messages with actions use SNACKBAR_UNDO_MS, others 6 s. Not yet checked on a device.
- **Phone on its side** (`sideways = !double && width > height && height < 500`): sound. Run 2 shot 05 shows the timer, Discard, Done and both sides. The ring height still subtracts Done's height, so the ring falls back to text (cosmetic).
- **Add baby** (Alert.prompt, iOS only): works, and Cancel adds nothing. Add with an empty name still makes a nameless baby, because addBaby('') saves "". Severity 1. Android still adds a nameless baby at once.
- **Remove asks first, Privacy row, dark keyboard, editor "Now" only for new feeds, Nursing time uses mins()**: all correct. All 9 locales have the new keys, and "{n} day/days" exists in each.
- **Return key Next** (`onSubmitEditing={next}`): correct, not yet checked on a device.

## Ledger claims with no evidence
- Fix pass 3 (10 s Undo, return key, wording): no run after it.
- "Titles fit beside the folded Duo's camera strip": only checked on the 17e (run 2 shot 20), never on the folded Duo.
- Breaker's severity 3 (late Undo opened the Log sheet) was confirmed fixed only on the 17e, never re-run on the Duo.
- The ledger never mentions these open severity 2 items: a blank screen for 4 to 10 s on first launch (mobile, non-native), Privacy opening a bright white page, and a Left tap ignored just after the Log sheet closed (impatient).

## Round 3 checks
1. 17e portrait: Done, wait 11 s, tap 3 times where Undo was. Nothing should open. Undo at about 9 s should restore the feed.
2. 17e landscape: Discard, then Undo at about 8 s should restore the feed. Check that the snackbar doesn't cover Settings.
3. Duo folded: Done, then 3 late taps where Undo was. No Log sheet, and the "Backup and sharing" title is whole.
4. Setup on the 17e: the return key says Next and moves to step 2. Step 3 reads "your baby's age".
5. Settings, Another baby, Add with an empty name: note whether a nameless baby appears.
6. Cold launch of a release build on the 17e: time the blank screen. Then close the Log sheet and tap Left at once: does the feed start?
