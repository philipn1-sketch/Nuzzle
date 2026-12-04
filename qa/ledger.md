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
