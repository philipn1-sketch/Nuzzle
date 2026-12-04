# Nuzzle: QA ledger

## Before round 1 (lessons from the Swift apps)
- **Landscape:** allowed (orientation "default"). Side safe areas and a 640 point readable width were already in.
- **Double page:** on a window at least 700 wide and 500 tall (the unfolded Duo), the timer and side buttons sit on the left page and today's feeds on the right; each row opens the feed to edit. Uses existing strings only.
- **Checks:** types and 266 logic tests pass; no dashes in app text. `npx expo lint` needs an ESLint upgrade first (an unfinished lint setup is in the working tree and wasn't touched).
- **Checked on the unfolded Duo:** the double page shows. Evidence: `first-users/evidence/duo-open-double-page.png`. Test builds skip app icon compilation, because the untracked watch icon set is empty.
