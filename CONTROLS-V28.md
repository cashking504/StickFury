# Mobile 28: alternate movement and isolated control check

Cash reports immediate inability to move on iPhone even away from enemies and no blocking message, after closing/reopening PR #27 preview. The issue is not confirmed resolved on iPhone.

Desktop browser QA using the local preview: original #27 joystick moved the hero from fresh mission start until pistol pickup. Mobile 28 control check successfully started without enemies; new right button changed measured travel to +313, left changed it back to +54, analog stick moved it again to +153. Start Mission restored the actual wave. These were real desktop browser interactions, not actual touch hardware or iPhone testing.

A separately routed controls-v28.html identifies itself as MOBILE 28. New left/right hold buttons are an independent input path feeding the existing approved joystick axis (walk initially, sprint after 0.32 s). Both pointer and legacy touch streams can activate them; late releases cannot stop newer owners. Control check disables enemies/spawning and displays actual input, speed, and signed displacement until Start Mission resets to the ordinary campaign. Nothing in the production index or authentication changed. Original update and walk rig are byte-identical.

Tests: 14/14 alternate control checks, 14/14 previous movement lock, 19/19 prior input, 8/8 frame pacing, 39/39 species, campaign VM no failures. User must confirm iPhone behavior. Review only; no production deployment, merge, or auth change.
