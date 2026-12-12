# Cloveleaf

A private cooking journal for recipes you want to make again. Discover a dish, save it to your cookbook, then record what you changed and how it turned out.

**IN3210 Mobile Applications Development · Assignment 2 · 234095F**
The final two numeric digits are 95. Digit 5 assigns Food & Recipes and digit 9 assigns personal notes and photos on favourites. The assessment permits Expo. The screen called Discover is the Home tab. Cookbook is the Favourites tab.

## Run the project

Open the repository root or extract the release ZIP and open its inner `cloveleaf` folder. Copy `.env.example` to `.env` before starting Expo. Use Node 22.13+ on the 22.x line or Node 24.3+ on the 24.x line.

```sh
npm ci
npm start -- --lan
```

Use an Expo Go installation compatible with SDK 58. Keep Metro running and connect the computer and phone to the same Wi-Fi. Scan the QR code with Camera on iPhone or Expo Go on Android. Native builds use the launcher artwork in `app.json`. The Expo Go launcher itself keeps its own icon.

### Sign in and environment configuration

Login always opens with blank username and password fields. Enter an existing DummyJSON account and tap **Sign in**. Registration submits the validated fields to the configured service. DummyJSON simulates registration and leaves new submissions unavailable for subsequent login.

The release ZIP includes `.env.example` with public API settings and blank classroom fields. To enable the local reference check, fill in both `CLOVELEAF_CLASSROOM_USERNAME` and `CLOVELEAF_CLASSROOM_PASSWORD` in your Git-ignored `.env` with the public classroom pair. Leaving both empty enables ordinary DummyJSON sign-in. Supplying only one stops configuration with a clear error. Restart Metro after editing these settings.

Expo evaluates `app.config.js` at startup or export. It reads the two values and exposes SHA-256 fingerprints of the normalised username and the username/password pair in the public manifest. The password comparison preserves whitespace and case. A mismatch for the configured account produces the normal sign-in error. Every accepted sign-in still needs a valid server response. Other DummyJSON accounts are verified by the service. The reference is suitable only for a public classroom account because a distributed fingerprint can be tested offline. End-user passwords belong only in the sign-in form. SecureStore persists the session tokens. [Expo environment variables](https://docs.expo.dev/guides/environment-variables/) · [DummyJSON authentication](https://dummyjson.com/docs/auth)

## App flow

| Screen | What you can do |
| --- | --- |
| Login and Register | Enter the account details and sign in. Submit the registration form with field-level validation. Both forms use a full-height breakfast photograph with a bottom-aligned, scrollable sheet. The photograph takes up less space when the keyboard opens. |
| Discover | Tap the personalised greeting to open Profile. Switch between Sri Lankan dishes and TheMealDB categories, scroll the recipe list, open a dish, save it or retry a failed request. |
| Recipe details | Read ingredients, measures and method, add or remove a favourite, see its personal note and photo, and open its editor. |
| Cookbook | Browse the signed-in account’s saved dishes and journal previews. Open the recipe or edit its journal directly. The empty state returns to Discover. |
| Cooking journal | Edit a note up to 500 characters, save or clear it, choose a gallery photo, take a camera photo, replace or remove it. Saving the note and saving a photo are separate actions. |
| Profile | Check the current account and its recipe, note and photo totals. Appearance follows device settings. Return to the cookbook or sign out. |

## Architecture

`App.tsx` restores the session and cached public recipes. `src/navigation` separates the signed-out stack from the three signed-in tabs and the details/editor stack. Routes carry a recipe ID. Screens access data through typed hooks. `src/features` groups authentication, recipes, network state, favourites, Home and Profile. `src/components` holds shared controls. `src/theme` owns palettes, spacing, text sizes and device appearance handling.

### Key decisions

1. **RTK Query handles public recipes.** Discover and Details request different data. Passing only the ID lets Details request the full recipe, while RTK Query reuses responses and Redux tracks freshness and network conditions.
2. **Storage follows the lifetime of the data.** SecureStore owns auth tokens. AsyncStorage holds public snapshots and each account’s favourite metadata. Appearance follows the device setting. Personal photo bytes live in the app documents directory. When replacing a photo, the app saves its new URI before cleaning up the old owned file. User accounts keep separate collections.
3. **Network measurements affect downloaded bytes.** NetInfo supplies connection type, cost and reachability. Observed recipe-request times help detect sustained slow or responsive connections. TheMealDB thumbnails and Wikimedia recipe photos have server-sized variants. Local journal photos keep their original local URI. Offline, a cached variant can satisfy the request.
4. **Make actions legible on layered surfaces.** Cloveleaf uses deep teal for actions, sage and ivory surfaces, apricot accents, Lora headings, and DM Sans labels and body copy. The full-width glass tab bar occupies its own space below the content. The active destination has a filled teal symbol in light mode and a pale mint symbol in dark mode. On compact widths or at larger system text sizes, labels sit below their icons. Android 12+ can blur the photograph behind the sign-in sheet. Other Android panels use a tinted surface. iOS uses native blur and switches to opaque glass-panel backgrounds when Reduce Transparency is enabled. Text inputs keep an opaque fill and field-level errors. The navigation bar reserves its own height and accounts for the bottom safe area.

## Artwork and recipe photo credits

The launcher icon is an original generated portrait of a Sri Lankan home cook with a curry leaf tucked behind her ear. The egg hopper photograph on the account screens was generated for Cloveleaf. Lora and DM Sans are bundled via Expo Google Fonts. Recipe data and remote category photography come from [TheMealDB](https://www.themealdb.com). The Sri Lankan selection uses the following Commons images. The app requests different thumbnail widths and crops them to fit the screen. The original images retain their respective licences.

| Image | Credit | Licence |
| --- | --- | --- |
| [Kottu](https://commons.wikimedia.org/wiki/File:Kottu.jpg) | Janice99999999999 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Dhal, Sri Lanka](https://commons.wikimedia.org/wiki/File:Dhal-Sri_Lanka_%281%29.jpg) | Ji-Elle | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Kiribath](https://commons.wikimedia.org/wiki/File:Kiribath_%28milk_rice%29.jpg) | AntanO | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Egg hoppers](https://commons.wikimedia.org/wiki/File:Egg_hoppers_sri_Lanka.jpg) | Z thomas | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Watalappan](https://commons.wikimedia.org/wiki/File:Watalappan-Sri_Lanka.jpg) | Ji-Elle | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

## Verification and submission

```sh
npm run lint
npm run typecheck
npm test -- --runInBand
npx expo export --platform all
```

See the [feedback behavior and verification guide](docs/feedback-update.md) for expected outcomes and regression checks.

### Interface captures

- [App icon](screenshots/01-app-icon.png)
- [Login](screenshots/02-login.png) and [registration](screenshots/03-sign-up.png)
- [Discover](screenshots/04-home.png) and [recipe details](screenshots/07-recipe-details.png)
- [Cookbook](screenshots/05-cookbook.png) and [cooking journal](screenshots/08-cooking-journal.png)
- [Profile in light mode](screenshots/06-profile.png) and [dark mode](screenshots/09-profile-dark.png)
