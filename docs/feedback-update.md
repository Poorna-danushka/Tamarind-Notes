# Cloveleaf feedback behavior

| Action | Expected outcome |
| --- | --- |
| Sign in or register | Empty or invalid fields show field-level errors. A rejected sign-in keeps the username and allows retry. Registration reports either account creation or receipt by the simulation service. |
| Save or remove a cookbook entry | Discover, Cookbook, and Recipe Details report the outcome after persistence. The screen keeps the confirmation visible if its recipe row disappears. A failed write names the recipe and allows retry. |
| Save or clear a cooking note | The editor reports completion after persistence. A failed save keeps the draft. Changes typed during a save stay unsaved until the next successful write. |
| Add, replace, or remove a photo | Permission denial and cancellation have separate messages. Successful writes update the journal. If an old file cannot be deleted after persistence, the message explains both outcomes. |
| Sign out | If clearing the secure session fails, Profile reports that the user is still signed in and enables another attempt. |

The Jest suite covers these flows with mocked network responses, storage, and media pickers. Typecheck and lint cover the application and tests. The Expo export checks that both mobile bundles build.

On iPhone and Android, check device appearance changes, large text, keyboard layout, camera and gallery permissions, offline relaunch after a save, and feedback announcements with the system screen reader. Record the device and OS version alongside any observations.
