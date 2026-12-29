# KidFin

A React Native + Expo app for kids to track allowance, complete chores, and save toward goals.

## Setup

```bash
npm install
npm start          # Expo Dev Server (scan QR with Expo Go)
npm run android    # Android emulator / device
npm run ios        # iOS simulator (macOS)
npm run web        # Browser preview
npm run typecheck  # TypeScript check
```

## Project structure

```text
App.tsx                 # Root component: providers + navigator
index.ts                # Expo entry point
app.json                # Expo app configuration
assets/                 # App icon, adaptive icon, splash, favicon
src/
  screens/              # WelcomeScreen, LoginScreen, RegisterScreen, HomeScreen, ChoresScreen, GoalsScreen, ProfileScreen
  components/           # Reusable UI (PiggyBankIllustration, BalanceCard, AuthField, ActionButton, ProgressTrack, ...)
  context/              # KidFinProvider, RegistrationProvider + hooks and types
  navigation/           # Root stack (Welcome -> Login / Register -> Main tabs) and route types
  utilities/            # Formatting, calculations, validation, and theme tokens
```

## Theme

`src/utilities/theme.ts` defines the reusable KidFin design tokens used across every screen,
component, and navigation style:

- `palette` / `colors` — child-friendly purple, yellow, green, orange, and white palette
  with semantic aliases (`primary`, `accent`, `success`, `warning`, `surface`, `text`, ...)
- `fontSizes` — `xs` through `hero`
- `spacing` — `xs` through `xxxl`
- `borderRadius` — `sm` through `xxl` plus `pill`
- `theme` — combined token object

State is seeded with demo data and kept in memory via `KidFinProvider`; data resets on reload.
Registered accounts are tracked in memory via `RegistrationProvider` (email duplicates are
prevented within a session; no backend or plaintext password storage is used).
`Common-Template/` is an existing submodule and is left untouched.
