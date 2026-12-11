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
