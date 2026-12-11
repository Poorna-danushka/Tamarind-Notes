# AI usage

I used ChatGPT for help during development, including planning the app structure and reviewing some code changes. I made the final decisions and checked the changes in my project. I also used AI to help write parts of the development notes.

## Authentication configuration

While reviewing the sign-in setup, I noticed demo login details and default authentication settings in the project. I removed the demo account details from the README and test examples. I moved the authentication API address, routes, and registration mode into my local `.env` file, and added example values to `.env.example` so the project can be configured on another machine.

I learned that Expo `EXPO_PUBLIC_` values are included in the app, so they are not a safe place for private keys or passwords. Users enter their own sign-in details in the app. Any private service credentials need to stay on a backend.

ChatGPT helped me find the configuration and update the code and documentation. I reviewed the changes and ran `git diff --check`. I did not run the test suite for this update.

Commit message I plan to use:

```text
fix: move auth configuration to environment variables
```

## Profile and Sri Lankan recipe photos

I wanted a profile page and better pictures for the Sri Lankan recipes. With ChatGPT's help, I added Profile to the signed-in tabs, moved sign-out there, and connected the profile to the user's account and saved recipes. I also changed the Sri Lankan recipe photos to direct URLs in `.env` and `.env.example`, removed the old bundled food photos, and updated the image credits in the README.

I checked the changes with `git diff --check` and `npm.cmd run typecheck`. Typechecking passed. I did not run the test suite.

Commit message I plan to use:

```text
feat: add profile screen and refresh Sri Lankan recipe photos
```
