# 🧵 TexCalc

**Next-Gen Industry Standard Calculator for Textile Engineers**

![Status](https://img.shields.io/badge/Status-Work_in_Progress-orange)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![Tech Stack](https://img.shields.io/badge/Tech-Next.js_%7C_React_%7C_Tailwind_v4-emerald)

TexCalc is a bilingual textile engineering calculator built with Next.js, React, and Tailwind CSS. Its server-rendered routes provide search-friendly pages for each textile discipline, while interactive calculators run in the browser.

## ✨ Features

### 🚀 Current Features
* **Yarn Count Converter:** Instantly convert between English (Ne), Metric (Nm), Tex, and Denier.
* **Textile calculators:** Spinning, weaving, knitting, dyeing, garments, textile quality control, and unit converters.
* **Modern UI/UX:** Responsive interface with a dark and light theme.
* **Theme Support:** Smooth Dark and Light mode toggling.
* **Bilingual:** Bangla and English interface.
* **Favorites and history:** Saved locally in the browser.
* **SEO-ready routes:** Each calculator section and tab has its own static URL and page metadata.
* **Offline Android app:** Capacitor packages the locally bundled calculator interface; calculations work without an internet connection.

### 📅 Upcoming Features (Roadmap)
Future plans may include an Android app and additional textile calculators.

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

4.  **View in Browser:**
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
