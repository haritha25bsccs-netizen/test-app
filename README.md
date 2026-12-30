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
  screens/              # Welcome, Login, Register, Home (dashboard), Chores, Goals, Profile, SaveMoney, SpendMoney, Interest, ParentDashboard, ParentApproval
  components/           # Reusable UI (PiggyBankIllustration, DashboardCard, BalanceCard, AuthField, ActionButton, ProgressTrack, ...)
  context/              # AuthProvider, shared MoneyProvider (MoneyContext) + hooks and types
  navigation/           # Auth stack (Welcome -> Login / Register), Main stack (dashboard cards), bottom tabs
  utilities/            # Formatting, calculations, validation, theme tokens, AsyncStorage helpers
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

The Home dashboard shows the child's name, available coins, total earned coins and total savings,
plus six navigation cards: **Earn Coins** (Chores), **Save Money**, **Spend Money**, **My Goals**,
**Interest** (5% bonus on new savings) and **Parent Dashboard**. Coin amounts are displayed with
the 🪙 symbol via `formatCoins` / `formatSignedCoins`. The separate **Save Money** screen lets
children enter or pick a coin amount, validates it and moves it from available coins into a chosen
savings goal without allowing more than the available balance.

Chores appear in colourful cards with title, description and reward coins. Submitting a chore
sets it to **Pending Approval** and disables further submissions. The **Parent Approval** screen
(reached from the Parent Dashboard) lists submitted chores with **Approve** and **Reject** buttons;
approval credits the reward to the child's available coins exactly once and immediately updates
the chore status, while rejection returns the chore to **To Do**.

State is seeded with demo data and kept in memory via the shared `MoneyProvider` (`MoneyContext`); data resets on reload. All coin actions use reliable state updates, block negative balances/overspending, and prevent duplicate chore rewards/transactions so the dashboard stays in sync.
Registration, login and session persistence are handled locally by `AuthProvider` using
`@react-native-async-storage/async-storage`. Passwords are salted and hashed with `expo-crypto`
before storage (no plaintext passwords, no backend). The active session survives app restarts;
use **Log Out** on the Profile tab to clear it.
`Common-Template/` is an existing submodule and is left untouched.

