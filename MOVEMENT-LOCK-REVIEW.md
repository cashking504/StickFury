# Movement-lock review, based on PR #26 (95c2809)

Cash confirmed: joystick visually moves but hero stays still.
Reproduced on base with a 100x100 joystick, right/down (94,78):
- joy 0.84366, joyY 0.53688; hero remained x=500 for 40 simulated frames.
- moving further sideways (96,65) still produced x=500 because crouch hysteresis held until joyY<.26.
- straight sideways (96,50) resumed movement.
After fix, (94,78) produced x=720.99 in 40 frames (normal sprint), and the same applies leftward.

Horizontal intent now overrides the crouch latch without eliminating vertical 48%/26% crouch hysteresis. A fresh primary thumb press can recover stale capture. Live touch lists remove missing action-finger registrations without clearing the joystick. Status message appears only when sustained directional input is not moving the simulation; it distinguishes existing collision/sector/attack locks. Simulation update and original walk/hero renderer unchanged. Input-only correction with separate preview; no production edits, auth changes, merge or deployment authorization.

Checks: 14 new movement-lock tests, 19 prior input checks, 8 prior smoothing checks, 39 species checks, campaign mechanics VM passed. iPhone hardware/browser not tested.

Run: node tests/movement-lock-test.cjs movement-lock-review.html
