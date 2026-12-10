# Tamarind Notes

IN3210 Mobile Applications Development · Assignment 2 · Student 234095F

Browse TheMealDB recipes, save favourites, and attach a private cooking note and photo to a saved dish. The last numeric digit (5) selects Food & Recipes. The preceding digit (9) assigns personal notes and photos.

## Run the app

Use Node 24, npm, and an Expo Go client compatible with SDK 58. From the project folder:

```sh
npm ci
npm start -- --lan
```

On the same Wi-Fi, scan the QR with the iPhone Camera or the Android Expo Go scanner. Leave Metro running. The provided demo account is `emilys` / `emilyspass`. Registration uses DummyJSON's simulated endpoint and redirects to Login. New registrations do not create reusable credentials on that service.

## Try the assignment flow

1. Sign in and check the first name on Home. Choose a category, open a recipe, and save it.
2. On Details, tap Add note & photo. Enter a cooking note and tap Save note. Choose a gallery image or take a photo. Return to Details to read the saved entry.
3. Open Favourites and return to the dish. Replace or remove the photo and check the note.
4. Switch appearance, fully close the app, and reopen. Check the theme, favourite, note and photo. An annotated favourite asks for confirmation before removal.
5. Sign out and sign in with a different valid account to check that the collections are separate.

## Architecture and decisions to review

- **Navigation by recipe ID.** Signed-out screens live in a separate stack. Signed-in users have Home and Favourites tabs. Both lists navigate to a single Details route and pass a typed ID. Details owns its fetch and retry state.
- **Redux Toolkit and RTK Query.** Redux shares favourite and account state between screens. RTK Query owns requests and normalised public recipe responses. NetInfo, read latency, and connection cost determine the requested thumbnail variant. Bounded snapshots in AsyncStorage keep previously loaded public content available.
- **Different storage for different data.** SecureStore holds session tokens. AsyncStorage holds favourite records per account, including note text and the local photo URI. The image bytes live in app documents. Replacement persists the new URI before deleting the previous owned file. Removing the app can remove local content.
- **Recipe-journal interface.** Theme tokens in src/theme define the shared palette and typography. A bundled cover gives Login an identity without another network request. Home emphasises the first real result, Favourites surfaces personal notes, and Details keeps recipe content and personal edits visually distinct.

## Project layout

| Location | Responsibility |
|---|---|
| App.tsx, src/navigation | Session restoration, providers, route types, stacks and tabs |
| src/features/auth | Login, simulated registration, validation and secure session |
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
