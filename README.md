# VoltX

**VoltX** is a focused **React Native (Expo)** demo of a premium **EV companion app**: dark UI, vehicle snapshot dashboard, simulated remote controls, and restrained motion. It is built as a **portfolio-quality Phase 1** shell—typed state, clear folders, and stable fixtures—ready to swap in real APIs later.

## Phase 1 (this repo)

- **Splash** with timed gate and entrance motion  
- **Auth shell**: login / “Explore demo” → main app  
- **Home**: dashboard fixture (greeting, hero card, quick actions row, charging summary, insights)  
- **Controls**: Zustand-driven vehicle state, async-ish actions, toast feedback, climate stepper  
- **Profile**: active vehicle readout from store  
- **Design system**: colors, spacing, typography, radii, shadows, shared cards & buttons  
- **Motion**: Reanimated enter transitions, press feedback, tab fade + subtle tab-button scale  

## Stack

| Area | Choice |
|------|--------|
| Runtime | Expo SDK ~54, React 19, React Native 0.81 |
| Navigation | React Navigation (native stack + bottom tabs) |
| State | Zustand |
| Animation | Reanimated 4, `react-native-worklets`, Gesture Handler |
| Styling | StyleSheet + shared theme tokens |

## Architecture decisions

- **`src/data/`** — `dashboardFixture` and `vehicleSeed` hold **deterministic demo data** (fixed timestamps) so UI and screenshots stay stable; production would replace these with API/cache layers.  
- **`src/store/`** — Vehicle + loading + toast live in one Zustand store; **`resetToSeed()`** restores the seed for repeatable demos.  
- **`src/types/`** — Domain types split by area (`vehicleState`, `dashboard`, `remoteCommandContract`). The **remote command union** is defined for **Phase 2** API work and is not wired into the UI yet.  
- **`src/components/ui/`** — Small reusable primitives (`KickerRow`, `StatMetric`) to avoid repeating icon+label patterns.  
- **`src/utils/controlIcons.ts`** — Single place for control-tile icon outline/filled resolution.  
- **Navigation** — Root stack: Login → Main tabs; splash handled at app root before `NavigationContainer` mounts.  

## Phase 2 (planned)

- Real **auth** session, token refresh, and secure storage  
- **WebSocket / REST** vehicle sync and optimistic updates  
- **Command pipeline** using `VehicleControlAction` in `remoteCommandContract.ts`  
- **Home** wired to the same vehicle model as Controls (single source of truth)  
- **Quick actions** on Home executing real commands / sheets  
- **Telemetry**, error boundaries, and E2E tests  

## Reanimated 4 / iOS notes

Reanimated **4.x** depends on **`react-native-worklets`** (native). It is listed in `package.json` and installed via `npx expo install react-native-worklets`.

The app entry (`index.ts`) imports **`react-native-reanimated` before `react-native-gesture-handler`**, which avoids “NativeWorklets / runtime not ready” host errors during startup.

If you still see a stale runtime error after upgrading native deps: stop Metro, run `npx expo start --clear`, and **rebuild** the app (Expo Go should pick up compatible binaries with SDK 54; custom dev clients need a new native build).

## Scripts

```bash
npm install
npx expo start
```

Typecheck:

```bash
npx tsc --noEmit
```

## License

Private / portfolio use unless otherwise specified.
