# Story 23: Journal Form Design

**Status:** in progress

## Goal

Carry the hand-drawn pose deck's warm palette into login and practice-log forms.

## Acceptance Criteria

- [x] Use a hand-drawn Warrior mark on the login page.
- [x] Share field and label styles across login and practice-log forms.
- [x] Group the peak pose thumbnail, name, and change action in one control.
- [x] Give prop icons a consistent palette and make selected props visually distinct.
- [ ] Review desktop and mobile layouts in the browser.
- [ ] Confirm email and Google login, log creation and editing, and persistence of selected poses and props.

## Validation

ESLint passed for the changed components, and Impeccable reported no findings for the scanned components. Browser review and functional checks remain open.

Open `/login`, then sign in and open `/log`. Create a log, select a peak pose and props, save, and reopen it in edit mode. Check the layout at desktop and mobile widths and confirm the saved selections are present.
