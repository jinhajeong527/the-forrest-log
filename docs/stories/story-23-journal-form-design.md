# Story 23: Journal Form Design

**Status:** in progress

## Goal

Carry the hand-drawn pose deck's warm palette into login and practice-log forms.

## Acceptance Criteria

- [x] Use a hand-drawn Warrior mark on the login page.
- [x] Share field and label styles across login and practice-log forms.
- [x] Group the peak pose thumbnail, name, and change action in one control.
- [x] Give prop icons a consistent palette and make selected props visually distinct.
- [x] Clarify how to add and edit a practice sequence from the log form.
- [x] Add README screenshots for the log, library, and sequence builder.
- [ ] Review desktop and mobile layouts in the browser.
- [ ] Confirm email and Google login, log creation and editing, and persistence of selected poses and props.

## Validation

ESLint passed for the changed components, and Impeccable reported no findings for the scanned components. Desktop verification covered the date filter and saving five poses to an existing demo log. The README screenshots were captured from the running app. Mobile and login checks remain open.

Open `/login`, then sign in and open `/log`. Create a log, select a peak pose and props, save, and reopen it in edit mode. Check the layout at desktop and mobile widths and confirm the saved selections are present.
