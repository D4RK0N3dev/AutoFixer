# Project
AutoFixer driver home screen. Expo SDK 58, React Native 0.88, TypeScript strict.
Recruitment task, 2h budget. Reviewers run it with `npx expo start` in a simulator.

# Environment
- Dev machine is Linux: no iOS simulator. Verify on the Android emulator.
- The owner checks two phones via Expo Go by hand:
  - iPhone 16 Pro: the reference for haptics, motion and safe areas.
  - Motorola Moto G60: the lower bound (weak vibration motor, older Android).
- Call out iOS/Android differences (shadows, fonts, safe areas) when you see a risk.

# Hard constraints
- Only libraries available in Expo Go for SDK 58. No custom native code, no dev build.
- Install deps with `npx expo install`, never plain npm install (keeps SDK-matched versions).
- No backend, no auth. Data lives in src/data/*.json.
- Do not upgrade to SDK 59 or use expo@next.

# Commands
- Typecheck: npx tsc --noEmit
- Tests: npx jest
- Health check: npx expo-doctor
- Run on emulator: npx expo start --android
- Screenshot: scripts/shot.sh <name>   (writes shots/<name>.png via adb)
- Tap: adb -e shell input tap <x> <y>   (-e = emulator, even with a phone plugged in)

# Conventions
- Pure logic in src/domain (no React imports), UI in src/features and src/components.
- Design tokens only from src/theme/tokens.ts. No inline hex colors.
- Haptics only through src/lib/haptics.ts, analytics only through src/lib/analytics.ts.
- Animations: Reanimated springs, respect useReducedMotion.
- Reference material (site screenshots, part photo) lives in ref/.

# Motion and haptics
- Gesture Handler 3 hooks (`usePanGesture`), not the deprecated `Gesture.Pan()`.
- `scheduleOnRN` from react-native-worklets, not the deprecated `runOnJS`.
- src/lib/haptics.ts exposes events (`drawerOpen`, `becameOverdue`), not styles. Screens never check the platform.
- iOS: rich, layered haptics. Android: single short pulses, at least 100 ms apart.
- Android: only `performAndroidHapticsAsync` with constants up to API 30 (newer ones throw on older systems).
  No `impactAsync` / `notificationAsync`: they are long buzzes on a weak motor.
- Haptics never carry information alone, and a haptics error never breaks an interaction.

# Workflow
- The approved plan is docs/PLAN.md. Work one phase at a time and stop at the end of each.
- One branch and one PR per phase. The owner reviews and merges. Commit and push only after the owner's OK.
- Delegate emulator testing and screenshots to the `emulator-tester` subagent (Haiku).
  Use a Haiku subagent for other simple, mechanical chores too.
- Code, decisions, judging screenshots and debugging stay with the main model.
