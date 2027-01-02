# 🧵 TexCalc

**Next-Gen Industry Standard Calculator for Textile Engineers**

![Status](https://img.shields.io/badge/Status-Live-brightgreen)
![Version](https://img.shields.io/badge/Version-1.1.0-blue)
![Tech Stack](https://img.shields.io/badge/Tech-Next.js_%7C_React_%7C_Tailwind_v4-emerald)

**Live site:** https://tex-calc.vercel.app

TexCalc is a bilingual textile engineering calculator built with Next.js, React, and Tailwind CSS — the full v1.0.33 feature set ported from the Flutter app (67 calculators, 12 categories) plus 4 extra calculators — 71 in total. Its server-rendered routes provide search-friendly pages for each textile discipline, while interactive calculators run in the browser.

## ✨ Features

### 🚀 Current Features
* **Yarn Count Converter:** Instantly convert between English (Ne), Metric (Nm), Tex, and Denier.
* **71 textile calculators** across 12 categories: spinning, spinning prep, weaving, weaving prep, knitting, dyeing, finishing, printing, garments, TTQC, converter, and IE — including the count converter, AQL sampling, SMV operation breakdown, and the FOB cost sheet.
* **Knowledge Base:** 249 textile terms in Bangla + English, offline, each linked to its calculator where one exists.
* **Intro onboarding** on first launch (3 slides, language chooser), gated by a saved flag like the Flutter app.
* **Modern UI/UX:** Responsive interface with a dark and light theme.
* **Bilingual:** Bangla and English interface (103 UI strings each), switchable any time.
* **Favorites, history, recent searches:** Saved locally in the browser; history entries reopen calculators with their inputs prefilled (max 10).
* **Share / copy / feedback:** Share a calculation as text, copy results, and report errors by prefilled email.
* **SEO-ready routes:** Each calculator has its own static URL (`/calc/:id`, legacy `/<category>/<tab>`), page metadata, Open Graph/Twitter cards, a canonical sitemap (`/sitemap.xml`) and `robots.txt`.
* **Installable PWA:** Web app manifest with 192/512 PNG icons, maskable icon, Apple touch icon and app shortcuts — installable on Android, iOS and desktop.
* **Offline:** A generated service worker precaches the whole static export, so every calculator and term works without a network after the first visit. It checks for a new deployment on every load and refreshes once when a new version takes over.
* **Tested:** `npm test` runs a Node regression suite covering all 71 calculators, Flutter-pinned formula values, validation, costing, feedback, search, the knowledge base, sitemap and PWA assets.
* **Offline Android app:** Capacitor packages the locally bundled calculator interface (released by CI on git tag).

## 🛠️ Tech Stack
* **Frontend:** Next.js App Router and React
* **Styling:** Tailwind CSS v4
* **Website:** Next.js static export, deployable to Vercel or any static host
* **Android:** Capacitor Android project using the same exported web app

## 🚀 Getting Started

Follow these steps to run the project locally on your machine.

### Prerequisites
* [Node.js](https://nodejs.org/) 20.9 or newer
* Git

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/mdrifatdev/texcalc.git
    cd texcalc
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

4.  **Run tests / lint / production build:**
    ```bash
    npm test
    npm run lint
    npm run build
    ```

5.  **View in Browser:**
    Open `http://localhost:5000` to view it in the browser. The development server listens on the local network, so you can also test it from a phone on the same network.

### Build the Android app

1. Install Android Studio and its Android SDK.
2. Create the native project once with `npm run android:add`.
3. Build the static app and sync it into Android with `npm run android:build`.
4. Open the Android project with `npm run android:open`, then build or run it from Android Studio.

The generated Android app loads its bundled files locally. The hosted website remains online-only; Android app updates require a new app build and release.

### Publish an Android GitHub Release

The `Release Android app` GitHub Actions workflow builds and publishes a signed APK whenever a version tag beginning with `v` is pushed (for example, `v1.0.0`). It also attaches a SHA-256 checksum.

Before the first release, add these repository Actions secrets under **Settings → Secrets and variables → Actions**:

* `ANDROID_KEYSTORE_BASE64`: the release keystore file encoded as Base64.
* `ANDROID_KEYSTORE_PASSWORD`: the keystore password.
* `ANDROID_KEY_ALIAS`: the signing key alias.
* `ANDROID_KEY_PASSWORD`: the signing key password.

After merging the workflow, create and push a version tag:

```bash
git tag v1.0.0
git push origin v1.0.0
```

The workflow generates the Capacitor Android project in CI, builds the APK, signs and verifies it, then creates a GitHub Release with generated release notes.

## 👨‍💻 Author

**Md. Rifat Aslam (@mdrifatdev)** *Textile Engineer & Programmer*

---
*Built to make complex textile calculations fast, accurate, and visually stunning.*
