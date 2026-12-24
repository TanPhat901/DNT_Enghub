# EngHub: Full-Stack Cross-Platform English & TOEIC Learning Application

**EngHub** is a full-stack, cross-platform English & TOEIC learning application built with **React Native (Expo SDK 58)** for mobile and web (`Enghub_mobile`), **React + TypeScript + Vite** for the web student/admin portal (`enghub-react`), and **Java Spring Boot** (`enghub-spring`) with **Google Gemini AI** integration for the backend.

---

## Features

### 1. Student Mobile App (`Enghub_mobile` — Android, iOS & Web)
- **Authentication & Profile:** Account registration, JWT login, cross-platform secure session persistence (`expo-secure-store` on iOS/Android, `AsyncStorage` on Web), profile editing, and attempt history.
- **Vocabulary & SRS:** Topic-based word lists, spaced repetition review, 3D flip **Flashcards** with audio playback (`expo-audio`) and Web Speech API / `expo-speech` pronunciation, real-time word search, and **Blast Game**.
- **AI Vocabulary Tools:** Camera/gallery **AI Scanner** to extract vocabulary from images, AI contextual example generator, and personal **Notebook**.
- **Listening Dictation (Part 1–4):** Interactive audio player (play/pause, seek, skip ±5s, playback speed `0.75x / 1x / 1.25x`), multi-level dictation hints (`30%`, `50%`, `100%`), streak/XP tracking, and AI sentence analysis.
- **Reading Comprehension (Part 7):** Single/Double/Triple passage filters, bilingual EN/VI reading, **Speed Reading** controller (WPM), and tap-to-explain word/sentence AI modals.
- **Writing & Translation:** AI topic generator, essay evaluation with detailed 6-criteria scoring and error corrections, and EN ↔ VI translation practice evaluated by AI.

### 2. Student & Admin Web Portal (`enghub-react`)
- **Student Web:** Full TOEIC test runner (`MOCK` and `PRACTICE` modes), detailed attempt results, and streaming **Ask AI** chat per question during practice.
- **Admin Panel:** Dashboard analytics, user & role management, class & assignment management, multi-step test creation/import/preview/review workflow, reading lesson management, and AI content generation (audio transcripts, translations, explanations).

---

## Technology Stack

### Mobile (`Enghub_mobile`)
- **Expo SDK 58** (`expo@^58.0.0`), **React Native `0.88.2`**, **React `19.3.0`**, **TypeScript `~6.0.3`**
- **Expo Router** (`~58.1.2`), **Zustand**, **Axios**
- `expo-audio`, `expo-speech`, `expo-image-picker`, `expo-secure-store`, `@react-native-async-storage/async-storage`
- `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-web`

### Web (`enghub-react`)
- **React**, **TypeScript**, **Vite**, **Tailwind CSS**
- **React Router**, **Axios**, **Lucide React**

### Backend (`enghub-spring`)
- **Java**, **Spring Boot**, **Maven Wrapper (`mvnw`)**
- **Spring Security** + **OAuth2 JWT (HS512)**
- **Spring Data JPA** + **Flyway** (`db/migration/V1`–`V19`)
- **Google Gemini API** (AI analysis, generation, grading, and SSE chat)
- **Cloudinary** (media storage), **Free Dictionary API** (`api.dictionaryapi.dev`)
- **OpenAPI / Swagger UI**

---

## Testing Instructions

To test the mobile application on a physical device or emulator:

1. **For Android Users:**
   - Install **Expo Go** on your Android smartphone (or open an Android Emulator).
   - Run `npx expo start -c` inside `Enghub_mobile` and scan the QR code (or press `a`).
2. **For iOS Users:**
   - Install **Expo Go** on your iPhone/iPad.
   - Scan the QR code shown in the Metro terminal.
3. **For Web Preview:**
   - Press `w` in the Metro terminal (or run `npm run web` inside `Enghub_mobile`) to open at `http://localhost:8081`.

> **Note:** Make sure your phone and the machine running `enghub-spring` are on the **same Wi-Fi/LAN**, and use your machine's **IPv4 address** instead of `localhost` when testing from a physical device.

---

## Setup & Installation

### 1. Backend Setup (`enghub-spring`)

#### Environment Variables
Create a `.env` file inside `enghub-spring/` (see `enghub-spring/.env.example`) and configure your database & secrets:

- **Database & Security:**
  - Database URL / username / password (in `application.properties` or environment variables)
  - `JWT_SIGNER_KEY`
- **Google Gemini AI:**
  - `GEMINI_API_KEY`
  - `GEMINI_MODEL` (e.g. `gemini-2.5-flash-lite` / `gemini-3.1-flash-lite`)
  - `GEMINI_ENABLED=true`
  - `GEMINI_DELETE_FILE_AFTER_USE=true`
- **Cloudinary & Upload Limits:**
  - `CLOUDINARY_CLOUD_NAME`
  - `CLOUDINARY_API_KEY`
  - `CLOUDINARY_API_SECRET`
  - `CLOUDINARY_FOLDER_ROOT`
  - `CLOUDINARY_FOLDER_ENV`
  - `MAX_FILE_SIZE`, `MAX_REQUEST_SIZE`, `MAX_SWALLOW_SIZE`

#### Starting the Backend
```powershell
cd enghub-spring
.\mvnw.cmd spring-boot:run
```
The backend runs at `http://localhost:8080/enghub`.

---

### 2. Mobile Frontend Setup (`Enghub_mobile`)

1. Navigate to the mobile directory and install dependencies:
   ```powershell
   cd Enghub_mobile
   npm install
   ```
2. Configure `Enghub_mobile/.env`:
   ```env
   EXPO_PUBLIC_API_URL=http://<YOUR_IPV4_ADDRESS>:8080/enghub
   ```
   > Find your local IPv4 address on Windows by running `ipconfig` (in Expo Go dev mode, `src/core/api/apiClient.ts` also auto-detects the Metro host IP).
3. Start the mobile app:
   ```powershell
   npx expo start -c
   ```

---

### 3. Web Frontend Setup (`enghub-react`) *(Optional — Admin & Web Test Portal)*
```powershell
cd enghub-react
npm install
npm run dev
```

---

## API Documentation

Once `enghub-spring` is running, open the built-in Swagger / OpenAPI documentation in your browser:
- **Swagger UI:** `http://localhost:8080/enghub/swagger-ui.html`
- **OpenAPI JSON:** `http://localhost:8080/enghub/v3/api-docs`

---

## User Manual

1. **Backend:** Start your SQL database, configure `enghub-spring/.env` (database credentials, `JWT_SIGNER_KEY`, `GEMINI_API_KEY`, `CLOUDINARY_*`), and run `.\mvnw.cmd spring-boot:run`. Flyway will automatically apply schema migrations (`V1`–`V19`).
2. **Frontend (`Enghub_mobile`):** Set `EXPO_PUBLIC_API_URL` in `Enghub_mobile/.env`, run `npm install`, start with `npx expo start -c`, then open on Android (`a`), Expo Go QR code, or Web (`w`). Register or log in to access Vocabulary, Listening, Reading, and Writing modules.
