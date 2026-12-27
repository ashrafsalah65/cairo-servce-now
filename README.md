# CairoServce Now ✈️

Customer service mobile application for **Cairo International Airport**, developed by **Ashraf Salah**.

## Demo Login Credentials
- **Manager Account:** Name `Ashraf Salah` | Password `123` | Security Statement `CAI-VIP`
- **Staff Account:** Name `Nourhan Hassan` | Password `123` | Security Statement `NOUR-T3`
- Or click **First-time login** to register a new account (saved locally in the browser/app database).

## Key Features Included
- **Layered Splash Screen**: Airbus widebody layered over the Cairo Airport terminal & VIP lounge welcome scene (auto-transitions after 4s, or tap to enter).
- **Login & First-Time Registration**: White background, bold Arabic `أهلاً وسهلاً`, welcoming host in a suit, "Who are you?", Security Statement, full registration fields (Name, Job Title, Work Location, Primary/Secondary/Landline Phone, Password, Confirm Password, Security Statement), and **Shift / Assignment Number** prompt on launch.
- **Trips & Daily Schedule**: Uses "Trip" with airplane icon & "Daily Schedule", covering International, Domestic, Tourism, Umrah, Hajj, and Special Mission flights. Includes departure reminders, completion summaries, manager staff assignment, global search (phone numbers, trips, clients, delayed notes, saved records), **Print Trip Manifest**, **Print Daily Summary**, and **Export to Excel (`.xlsx`)**.
- **Postponement & Cancellation**: Airline delays prepare automatic **WhatsApp** client notifications; personal client postponement requests go to managers and, once approved, are marked **Cancelled** with the manager's name and date.
- **Tasks, Call-Outs, Agenda & Smart 12-Hour Shift Assistant**: Log regular tasks, off-hours call-outs, non-working day, or public holiday tasks with a prominent button to send directly to the direct supervisor on duty. Includes an intelligent 12-hour shift summary engine & interactive Q&A.
- **Team Chat & Rapid Issue Broadcast**: Individual and group chats (**max 10 members** enforced), manager–staff messaging, emojis, **image & article attachments**, phone numbers shown, and urgent SOS broadcast button.
- **Colleagues, Vacations & Celebrations**: Manage colleagues' details & shift schedules (with update request workflow), track vacation balances & approvals, and post birthday/holiday greetings with emojis.
- **Flight Tracker, Banks, Services & Facilities**: Live-simulated SVG flight route tracker from Cairo (CAI), directory of government-affiliated banks (Al Ahli/NBE, Banque du Caire, Bank of Alexandria, Banque Misr, Nasser Social Bank), **Elderly Assistance**, **Ambulance Dispatch**, specialized screens for **Ministry of Civil Aviation**, **Airport Customs (Exports & Quarantine)**, **EgyptAir Cafeteria**, and **Parking Facilities**, plus a **Missing Data Entry** screen saved to the database.
- **Footer Credit**: Credits **Ashraf Salah** with live **download count**.

## Running Locally
```bash
npm install
npm run dev
```

## Building an Installable Android APK (and iOS Note)
Because this machine currently does not have the Android SDK / Gradle / Flutter installed, the project is configured with **Capacitor** and **PWA** support so you can install it immediately on Android & iOS OR compile a native Android APK cleanly:

### Option A — Automated APK Build (Recommended, Zero Local SDK Needed)
1. Push this folder to a GitHub repository.
2. Open the **Actions** tab and run **Build Android APK - CairoServce Now** (`.github/workflows/build-apk.yml`).
3. Download the compiled `CairoServce-Now-APK` artifact (`app-debug.apk`).

### Option B — Local Android Studio Build
```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
Then in Android Studio choose **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

### Option C — Instant Install on Android & iOS (PWA)
Deploy the `dist/` folder to HTTPS hosting (e.g., Vercel, Netlify, or GitHub Pages):
- **Android Chrome:** Menu → *Install app / Add to Home screen*
- **iOS Safari:** Share → *Add to Home Screen*

> **Important Platform & Security Notes:**
> - **APK files are Android-only.** iOS devices cannot install `.apk` files; iOS requires either the PWA above, TestFlight, or an Apple-signed `.ipa` via App Store / Enterprise distribution.
> - **Security warnings:** Sideloading an APK directly onto Android triggers Android's standard "Install unknown apps" / Play Protect prompt. To eliminate security prompts completely, sign the release APK/AAB with your keystore and publish it through **Google Play Store** (or managed enterprise MDM).
