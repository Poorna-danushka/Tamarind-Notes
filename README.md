# Cloveleaf

A private cooking journal for recipes you want to make again. Discover a dish, save it to your cookbook, then record what you changed and how it turned out.

**IN3210 Mobile Applications Development · Assignment 2 · 234095F**

The final two numeric digits are 95. Digit 5 assigns Food & Recipes and digit 9 assigns personal notes and photos on favourites. The assessment permits Expo. The screen called Discover is the Home tab. Cookbook is the Favourites tab.

## Run the project

Open the project root containing `package.json`. In the complete release ZIP, this is the inner `cloveleaf` folder. Use Node 22.13+ on the 22.x line or Node 24.3+ on the 24.x line.

```sh
npm ci
npm start -- --lan
```

In Windows PowerShell, use `npm.cmd` and `npx.cmd` if your execution policy blocks the PowerShell wrappers.

Use an Expo Go installation compatible with SDK 58. Keep Metro running and connect the computer and phone to the same Wi-Fi. Scan the QR code with Camera on iPhone or Expo Go on Android. Native builds use the launcher artwork in `app.json`. The Expo Go launcher itself keeps its own icon.

### Sign in and environment configuration

Enter the username and password from your local `.env`. The supplied full release ZIP includes the public classroom pair. In a fresh Git checkout, copy `.env.example` to `.env` and fill in `CLOVELEAF_CLASSROOM_USERNAME` and `CLOVELEAF_CLASSROOM_PASSWORD` with a matching **existing DummyJSON account**. Keep real personal credentials out of these files. Stop Metro before changing values, then restart Expo. If Expo Go still has an older manifest, restart with `npm start -- --clear --lan` and scan the new QR code.

The app checks the configured pair and requires a successful DummyJSON token exchange. Usernames are trimmed and lowercased. Password case and spaces are significant. Missing configuration, rejected credentials, a network failure and a secure-storage failure have separate feedback. Server-issued tokens go to Expo SecureStore. On restart, the app verifies the access token and the account identity. Signing out clears the secure record while preserving the configured account’s cookbook. The manifest contains hashes for a public teaching account. Server verification remains the authority for that account. [DummyJSON authentication](https://dummyjson.com/docs/auth) · [Expo SecureStore](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/)

**Create account** uses the simulated registration allowed by the brief. Enter a name, choose one of the two suggested handles, and complete the form. A successful registration opens Discover with the entered first name. The registration password is used only for form validation and is discarded. A temporary local profile in SecureStore keeps this session and its journal available through an app restart. Sign-out erases the temporary profile, cookbook, owned photos and guide flag. This handle cannot be reused on Login. The active profile does not receive a DummyJSON access token.

## Features

| Feature | What you can do |
| --- | --- |
| Branded launch and session restore | See the Cloveleaf mark while the app loads. Resume an active account or open Login when signed out. Retry if the app cannot verify the stored session. |
| Classroom sign-in | Sign in with the configured DummyJSON account. Field errors and service or storage feedback explain what to correct or retry. Signing out clears the session and preserves that account’s cookbook for the next sign-in. |
| Temporary registration | Enter your name, select one of two suggested usernames, and complete the email and password fields. Registration opens Discover with a personalised greeting. The workspace survives a restart, and sign-out clears its profile, cookbook, photos, and guide preference. |
| First-use guide | Follow tips above the Discover, Cookbook, and Profile tabs while the surrounding screen stays usable. Use Next, Skip, or Done. Dismissal is remembered per account. |
| Discover | Browse five curated Sri Lankan recipes or filter by TheMealDB category. Open a recipe, save or remove it from your cookbook, or tap the personalised greeting to open Profile. |
| Recipe details | Read ingredients, quantities, and cooking instructions. Add or remove a favourite, review its saved note and photo, or open the journal editor. |
| Cookbook | Browse your account’s saved dishes with note and photo previews. Open details, edit a journal entry directly, or remove a dish. If your cookbook is empty, return to Discover from the empty state. |
| Personal notes | Write, update, or clear a note of up to 500 characters for a saved recipe. Note and photo changes are saved independently. |
| Personal photos | Choose an image from the gallery or take one with the camera. Replace or remove the photo later. Cloveleaf keeps a local copy of each saved photo. |
| Save and retry feedback | See confirmation after cookbook and journal changes are saved. Retry supported operations after a failed write. Cookbook removal feedback stays visible after the recipe row disappears. |
| Profile | View the active account and its saved recipe, note, and photo totals. Return to the cookbook or sign out. Each account sees its own entries and totals. |
| Offline and slow connections | Browse bundled Sri Lankan recipes and previously cached recipe data when available. The app shows offline status, refreshes eligible recipe data after reconnecting, and adapts remote photo sizes to connection quality. |
| Appearance and accessibility | Follow the device’s light or dark appearance. The tab bar reflows at compact widths and larger text sizes. Controls expose labels and selection state, and feedback can be announced by screen readers. On iOS, glass panels respect Reduce Transparency. |

## Architecture

`App.tsx` restores the session and cached public recipes. `src/navigation` separates the signed-out stack from the three signed-in tabs and the details/editor stack. Routes carry a recipe ID. Screens access data through typed hooks. `src/features` groups authentication, recipes, network state, favourites, Home and Profile. `src/components` holds shared controls. `src/theme` owns palettes, spacing, text sizes and system appearance.

### Key decisions

These technical notes describe the implementation. For the assessed README, add your own reasoning and device observations.

1. **RTK Query handles public recipes.** Discover and Details request different data. Passing only the ID lets Details request the full recipe, while RTK Query reuses responses and Redux tracks freshness and network conditions.
2. **Storage follows the lifetime of the data.** SecureStore owns auth tokens. AsyncStorage holds public snapshots, first-use guide completion and each account’s favourite metadata. Personal photo bytes live in the app documents directory. When replacing a photo, the app saves its new URI before cleaning up the old owned file. User accounts keep separate collections.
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

### Screenshots supplied with the project

These captures come from an earlier mobile build. Select an image to see it at full size. [App icon](screenshots/01-app-icon.png).

| Login | Discover (Home) | Recipe Details |
| :---: | :---: | :---: |
| <a href="screenshots/02-login.png"><img src="screenshots/02-login.png" alt="Cloveleaf sign-in form with username and password fields over an egg hopper photograph." width="165"></a> | <a href="screenshots/04-home.png"><img src="screenshots/04-home.png" alt="Sri Lankan category selected, with Chicken Kottu Roti featured above the recipe list." width="165"></a> | <a href="screenshots/07-recipe-details.png"><img src="screenshots/07-recipe-details.png" alt="Chicken Kottu Roti with its saved status, journal action and ingredient quantities." width="165"></a> |

| Cookbook (Favourites) | Cooking Journal | Profile |
| :---: | :---: | :---: |
| <a href="screenshots/05-cookbook.png"><img src="screenshots/05-cookbook.png" alt="Chicken Kottu Roti saved in My cookbook with the Add note and photo action." width="165"></a> | <a href="screenshots/08-cooking-journal.png"><img src="screenshots/08-cooking-journal.png" alt="The empty note editor, character counter, gallery picker and camera action for Chicken Kottu Roti." width="165"></a> | <a href="screenshots/06-profile.png"><img src="screenshots/06-profile.png" alt="Profile in light mode with saved recipe, cooking note and photo totals." width="165"></a> |

<details>
<summary><strong>More mobile screens</strong> · Registration and dark appearance</summary>

| Create account · earlier form | Profile · dark appearance |
| :---: | :---: |
| <a href="screenshots/03-sign-up.png"><img src="screenshots/03-sign-up.png" alt="Earlier registration form with editable name, username, email and password fields." width="170"></a> | <a href="screenshots/09-profile-dark.png"><img src="screenshots/09-profile-dark.png" alt="The same profile and cookbook totals in dark mode." width="170"></a> |

</details>

#### First-use guide preview

This component preview uses sample data.

<a href="screenshots/first-use-preview.png"><img src="screenshots/first-use-preview.png" alt="A small guide above the tabs points to Profile and offers Skip and Done." width="170"></a>
