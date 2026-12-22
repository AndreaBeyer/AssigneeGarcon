# Assignée garçon Reader

<img src="assets/icon.png" width="96" alt="Reader icon">

Unofficial, free React Native / Expo reader for [Assignée garçon](https://assigneegarcon.tumblr.com/), a French webcomic by **Sophie Labelle**. Discover a random comic with one tap or browse the original posts in sequence.

[Lire en français](README.fr.md)

## Download

**[Download the Android APK (ARM64)](https://github.com/AndreaBeyer/AssigneeGarcon/releases/latest)**

- Standalone Android app (arm64-v8a), Android 7.0 or later.
- French and English comics and interface; adaptive phone and tablet layout.
- An internet connection is required. No account, advertisements, analytics, or in-app purchases.

## Features

- Switch between [Assignée garçon (FR)](https://assigneegarcon.tumblr.com/) and [Assigned Male (EN)](https://assignedmale.tumblr.com/).

- A large random button at the bottom, avoiding immediate repetition.
- Share a link to the current comic through the native Android share menu.
- Previous and next controls to browse the original archive pages.
- A responsive layout and light/dark system appearance.
- High-resolution original images loaded directly from Tumblr, with the original post link and attribution.
- Detects the current archive bounds, without downloading the archive.

## Developer setup

```sh
npm ci
npm test
npm run check
npm start
```

With the Android SDK and Java installed, `npm run build:apk:local` builds an ARM64 APK at `dist/assignee-garcon-reader-arm64.apk`. A dedicated signing key is kept outside the repository.

## Credits and independence

This non-commercial reader is not affiliated with Sophie Labelle or Tumblr. All comics belong to their respective rights holders. No comic images, screenshots or archive copies are included in the repository or the APK. The application opens original public Tumblr content on demand and provides a link to the original post. Availability depends on the creator's original website.
