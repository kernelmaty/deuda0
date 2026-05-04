# Plan Cero

Plan Cero is a production-ready MVP built with Expo, React Native, TypeScript, Expo Router, Firebase Anonymous Auth, Firestore and Context API.

It is not a finance dashboard. The app answers one question:

**What should I do with my money today?**

## Structure

```text
app/
  _layout.tsx
  index.tsx
  onboarding.tsx
  simulator.tsx

src/
  components/
    ActionCard.tsx
    PrimaryButton.tsx
    TextField.tsx
  domain/
    financeEngine.ts
  hooks/
    usePlanCero.tsx
  screens/
    HomeScreen.tsx
    OnboardingScreen.tsx
    SimulatorScreen.tsx
  services/
    firebase.ts
    planRepository.ts
  ui/
    theme.ts

tests/
  financeEngine.test.ts
```

## Firebase

Anonymous auth is used for the MVP. On first app open, the provider creates or loads a user.

Firestore collections:

```text
users/{userId}
debts/{debtId}
plans/{planId}
```

Copy `.env.example` and add Firebase public config values:

```text
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

If Firebase is not configured or offline, the app falls back to local in-memory mode so the MVP remains usable.

## Run

```bash
npm install
npx expo start
```

## Checks

```bash
npm run typecheck
npm run test
```

## Engine

`src/domain/financeEngine.ts` is pure TypeScript and covers:

- available money after expenses
- debt-to-income ratio
- snowball and avalanche priority
- auto strategy: average annual interest above 50% uses avalanche, otherwise snowball
- monthly budget
- daily spending limit
- payment recommendation
- warnings for overspending risk, missed payment risk, high interest debt and dangerous debt ratio
- crisis mode for months where money does not cover minimum payments plus inflation buffer

