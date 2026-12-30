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
  screens/              # Welcome, Login, Register, Home, Chores, Goals, Profile, SaveMoney, SpendMoney, Interest, ParentDashboard, ParentApproval, SavingsMatching, History, FinancialSummary
  components/           # Reusable UI (ScreenContainer, PiggyBankIllustration, DashboardCard, BalanceCard, StatCard, AuthField, FormField, ActionButton, ConfirmDialog, FeedbackBanner, EmptyState, LoadingView, ProgressTrack, ...)
  context/              # AuthProvider, shared MoneyProvider (MoneyContext) + hooks and types
  navigation/           # Auth stack (Welcome -> Login / Register), Main stack (dashboard cards), bottom tabs
  utilities/            # Formatting, calculations, validation, theme/responsive tokens, AsyncStorage helpers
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

Every screen uses `ScreenContainer` for safe-area and keyboard-safe responsive scrolling,
`useResponsive` for phone/tablet-width layouts, colourful icon cards (`DashboardCard`, `StatCard`,
`ActionButton`, `FormField`, `AuthField`), loading indicators (`LoadingView` during data hydration
and submissions), inline confirmations/errors (`FeedbackBanner`, `ConfirmDialog`), and friendly
empty states (`EmptyState`). Buttons and inputs use large touch targets, Android ripple feedback,
and iOS-appropriate keyboard/text content types.

The Home dashboard shows the child's name, available coins, total earned coins, total savings and
virtual interest, plus navigation cards: **Earn Coins** (Chores), **Save Money**, **Spend Money**,
**My Goals**, **Interest** (5% bonus on new savings), **Parent Dashboard**, **History** and
**Summary**. Coin amounts are displayed with the 🪙 symbol via `formatCoins` / `formatSignedCoins`.
The separate **Save Money** screen lets children enter or pick a coin amount, validates it and moves
it from available coins into a chosen savings goal without allowing more than the available balance.

Chores appear in colourful cards with title, description and reward coins. Submitting a chore
sets it to **Pending Approval** and disables further submissions. The **Parent Approval** screen
(reached from the Parent Dashboard) lists submitted chores with **Approve** and **Reject** buttons;
approval credits the reward to the child's available coins exactly once and immediately updates
the chore status, while rejection returns the chore to **To Do**.

The **Parent Dashboard** shows available coins, savings, spending, earned coins, completed chores
and savings goals with progress bars, plus links to **Chore Approvals**, **Savings Matching** and
**Financial Summary**. Savings Matching lets a parent enter a virtual matching contribution for a
goal; it requires confirmation before adding, moves coins from available coins into the goal (no
extra coins created), updates transaction history and blocks duplicate contributions.

**History** lists all transactions with description, amount and date, and provides type filters
(Earned, Saved, Spent, Interest, Parent match, Refund). **Financial Summary** computes total earned,
available coins, total savings, total spending and virtual interest from stored transactions and
current balances via `getFinancialSummary` in `src/utilities/calculations.ts`.

State is seeded with demo data and managed by the shared `MoneyProvider` (`MoneyContext`). All coin
actions use reliable state updates, block negative balances/overspending, and prevent duplicate chore
rewards/transactions so every screen stays in sync. Each child's wallet balance, savings, chores,
goals and transactions are stored under a separate AsyncStorage key
(`@kidfin/child-data/<email>`) and restored on app restart.

Registration, login and session persistence are handled locally by `AuthProvider` using
`@react-native-async-storage/async-storage`. Passwords are salted and hashed with `expo-crypto`
before storage (no plaintext passwords, no backend). The active session survives app restarts;
use **Log Out** on the Profile tab to clear it.
`Common-Template/` is an existing submodule and is left untouched.

