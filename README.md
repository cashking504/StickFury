# Stick Fury — v0.1

A landscape 2D mobile arcade karate fighter built with Godot 4. No external assets or paid game engine required.

## Prototype features
- Punch, kick, jump, block, knife, blaster and rocket attacks
- Enemy survival waves, a boss every fifth wave, health recovery and ammunition between waves
- Combo scoring, stylized blood particles with an on/off switch, and explosions
- Touch buttons, pause, resume and restart

## Run on a computer
Install Godot 4 from https://godotengine.org/download/ . Clone or download this repository, import project.godot, and press F6 (current scene) or F5 (main project).

## Controls
Mobile: left/right, jump, block, punch, kick, fire. Tap the weapon label to cycle weapons. Tap II to pause. Tap resume or the restart area on the pause menu. Toggle blood on the title screen.

Desktop: A/D, Space, Shift, J, K, L, Q, Escape and Enter.

## Mobile export
Install Godot export templates and configure an Android or iOS export preset. Android requires the Android SDK and JDK. iOS requires macOS, Xcode and appropriate signing for device distribution. This repository contains source, not a signed mobile app.

## Status
Initial source prototype committed. Engine execution and phone testing have not yet been performed. Further work: animation polish, audio, persistent high scores, level variety, balancing and signed mobile builds.
