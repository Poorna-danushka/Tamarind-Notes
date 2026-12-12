# Tamarind Notes

IN3210 Mobile Applications Development · Assignment 2 · Student 234095F

Browse TheMealDB recipes, save favourites, and attach a private cooking note and photo to a saved dish. The last numeric digit (5) selects Food & Recipes. The preceding digit (9) assigns personal notes and photos.

## Run the app

Use Node 24, npm, and an Expo Go client compatible with SDK 58. From the project folder, create your local environment file and install dependencies:

```powershell
Copy-Item .env.example .env
npm ci
npm start -- --lan
```

On the same Wi-Fi, scan the QR with the iPhone Camera or the Android Expo Go scanner. Leave Metro running. Copy `.env.example` to `.env` to configure the public auth and recipe API URLs, auth routes, registration mode, and Sri Lankan recipe photo URLs. Restart Expo after changing environment values. Sign in using an account accepted by the configured auth service. The sample signup endpoint is simulated and does not save reusable accounts; set `EXPO_PUBLIC_AUTH_API_BASE_URL`, `EXPO_PUBLIC_AUTH_REGISTER_PATH`, and `EXPO_PUBLIC_AUTH_REGISTRATION_MODE=persistent` for a real auth backend.

The Sri Lankan filter combines TheMealDB results with five built-in Sri Lankan recipes. This keeps the cuisine browseable when the public API lists the area but has no matching meals. Their Wikimedia Commons photos load from the per-dish `EXPO_PUBLIC_SRI_LANKAN_*_IMAGE_URL` values in `.env` and use Expo Image's disk cache. Recipe photos are not bundled in the app.

## Photo credits

The Sri Lankan recipe photos load from external URLs in `.env`. Credit each source:

- Kottu Roti — Janice99999999999, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), [file page](https://commons.wikimedia.org/wiki/File:Kottu.jpg).
- Parippu — Ji-Elle, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), [file page](https://commons.wikimedia.org/wiki/File:Dhal-Sri_Lanka_(1).jpg).
- Kiribath — AntanO, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), [file page](https://commons.wikimedia.org/wiki/File:Kiribath_(milk_rice).jpg).
- Egg hoppers — Z thomas, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), [file page](https://commons.wikimedia.org/wiki/File:Egg_hoppers_sri_Lanka.jpg).
- Watalappam by Ji-Elle, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Watalappan-Sri_Lanka.jpg). The app requests resized thumbnails.

Expo `EXPO_PUBLIC_` variables are included in the client bundle. Store only public URLs and non-sensitive configuration in them. Login usernames and passwords are entered by the user and sent to the configured auth service; never put account credentials, API secrets, private keys, or signing credentials in `.env` or the app bundle. Keep private service credentials on a trusted backend. Session tokens are stored with Expo SecureStore.

## Try the assignment flow

1. Sign in and check the first name on Home. Start with Sri Lankan recipes or choose another category, open a recipe, and save it.
2. On Details, tap Add note & photo. Enter a cooking note and tap Save note. Choose a gallery image or take a photo. Return to Details to read the saved entry.
3. Open Favourites and return to the dish. Replace or remove the photo and check the note.
4. Change the phone appearance between light and dark while the app is open. Check that the app follows the system and that the favourite, note and photo remain. An annotated favourite asks for confirmation before removal.
5. Open Profile to review your account and collection counts. Sign out there, then sign in with a different valid account to check that collections stay separate.

## Architecture and decisions to review

- **Navigation by recipe ID.** Signed-out screens live in a separate stack. Signed-in users have Home, Favourites, and Profile tabs. Recipe lists navigate to a single Details route and pass a typed ID. Details owns its fetch and retry state.
- **Redux Toolkit and RTK Query.** Redux shares favourite and account state between screens. RTK Query owns requests and normalised public recipe responses. NetInfo, read latency, and connection cost determine the requested thumbnail variant. Bounded snapshots in AsyncStorage keep previously loaded public content available.
- **Different storage for different data.** SecureStore holds session tokens. AsyncStorage holds favourite records per account, including note text and the local photo URI. The image bytes live in app documents. Replacement persists the new URI before deleting the previous owned file. Removing the app can remove local content.
- **Recipe-journal interface.** Theme tokens in src/theme define the shared palette and typography. A bundled cover gives Login an identity without another network request. Home emphasises the first real result, Favourites surfaces personal notes, Profile shows account and journal details, and Details keeps recipe content and personal edits visually distinct.

## Project layout

| Location | Responsibility |
|---|---|
| App.tsx, src/navigation | Session restoration, providers, route types, stacks and tabs |
| src/features/auth, src/features/profile | Login, configured registration, account profile, validation and secure session |
| src/features/home, src/features/recipes | Discovery, TheMealDB mapping, details and public caches |
| src/features/favourites | Owner-scoped metadata, writes, camera/gallery files and removal |
| src/features/network | Reachability, reconnect handling and image quality |
| src/components, src/theme | Controls, images, page identity, light/dark appearance |
| __tests__ | Automated regression coverage |

## Verification

```sh
npm run lint
npm run typecheck
npm test -- --runInBand
npx expo export --platform all
```

Before submission, add five real screenshots from the running app, write at least three design or technical decisions in your own words, and complete AI_USAGE.md with a specific suggestion you changed, why you changed it, and how you verified the result. Finish the device checks in “Try the assignment flow” on both platforms. These checks are not replaced by the automated suite or Expo export.
