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
