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
- Add deps with `npx expo install <pkg>`, never `npm install <pkg>` (keeps SDK-matched versions).
  Restoring existing deps from the lockfile with `npm ci` is fine.
- No backend, no auth. Data lives in src/data/*.json.
- Do not upgrade to SDK 59 or use expo@next.

# Commands
- Typecheck: npx tsc --noEmit
- Tests: npx jest
- Health check: npx expo-doctor
- Run on emulator: npx expo start --android   (add `--port 8082` if 8081 is taken by another project)
- Screenshot: scripts/shot.sh <name>   (writes shots/<name>.png via adb)
- Tap: adb -e shell input tap <x> <y>   (-e = emulator, even with a phone plugged in)

# Conventions
- expo-router with a single route: src/app holds only routes and the root layout, no UI logic.
- Shared values: `.get()` / `.set()`, not `.value` (React Compiler is on).
- Pure logic in src/domain (no React imports), UI in src/features and src/components.
- Design tokens only from src/theme/tokens.ts. No inline hex colors.
- Orange is the brand and CTA color, never a status. Status = red / amber / green plus icon and word.
- Haptics only through src/lib/haptics.ts, analytics only through src/lib/analytics.ts.
- Animations: Reanimated springs with explicit configs from tokens, respect useReducedMotion.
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
- A Stop hook (scripts/typecheck-hook.sh) runs tsc and blocks the end of a turn on type errors. Fix them, do not bypass it.
- The approved plan is docs/PLAN.md. Work one phase at a time and stop at the end of each.
- One branch and one PR per phase. The owner reviews and merges. Commit and push only after the owner's OK.
- Delegate emulator testing and screenshots to the `emulator-tester` subagent (Haiku).
  Use a Haiku subagent for other simple, mechanical chores too.
- Code, decisions, judging screenshots and debugging stay with the main model.
