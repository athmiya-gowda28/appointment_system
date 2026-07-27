# Appointment System — React Native (Expo)

Mobile app for the Appointment Booking System.

## Features

- Login (Doctor / Patient) with JWT
- Patient: search doctors, view details, book appointment, my appointments
- Doctor: view appointments, manage availability slots
- Loading indicators, form validation, error handling
- Auto logout on expired/invalid JWT

## Prerequisites

- Node.js 18+
- Expo Go app on your phone, **or** Android Studio emulator
- Backend API running (see backend README)

## Setup

```bash
npm install
```

### Configure API URL

Default:

- Android emulator: `http://10.0.2.2:3000/api`
- iOS simulator: `http://localhost:3000/api`

For a **physical device**, set your computer's LAN IP (pick one):

```bash
# Windows PowerShell example
$env:EXPO_PUBLIC_API_URL="http://192.168.x.x:3000/api"
npm start
```

Or set `extra.apiUrl` in `app.json`, for example:

```json
"extra": {
  "apiUrl": "http://192.168.1.10:3000/api"
}
```

`EXPO_PUBLIC_API_URL` takes priority over `extra.apiUrl`.

Cleartext HTTP is enabled for Android (`usesCleartextTraffic`) so the app can reach a local backend over `http://`.

## Run

```bash
npm start
```

Then press `a` for Android, or scan the QR code with Expo Go.

## Login credentials

Password for all seeded users: `Password@123`

| Role | Email |
|------|-------|
| Doctor | `doctor1@example.com` |
| Patient | `patient1@example.com` |

## Screens

1. Login
2. Doctor Search
3. Doctor Details
4. Book Appointment
5. My Appointments (Patient)
6. Doctor Appointments
7. Doctor Availability (add/delete slots)

## APK build (Android)

No pre-built APK is committed to the repo. Build one with either option below.

### Option A — EAS Build (recommended)

1. Install EAS CLI: `npm i -g eas-cli`
2. Login: `eas login`
3. Configure project: `eas build:configure` (creates Expo `projectId`)
4. Build APK (profile already defined in `eas.json`):

```bash
eas build -p android --profile preview
```

Download the APK from the EAS build page when it finishes.

### Option B — Local build

Requires Android SDK:

```bash
npx expo prebuild
cd android
./gradlew assembleRelease
```

APK path: `android/app/build/outputs/apk/release/app-release.apk`

For device testing against a LAN backend, set `EXPO_PUBLIC_API_URL` (or `extra.apiUrl`) before building.

## Related repos

- Backend: https://github.com/athmiya-gowda28/appointment_system_backend
- Mobile: https://github.com/athmiya-gowda28/appointment_system
