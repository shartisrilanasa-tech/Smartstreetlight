# Smart Street Light — Technician Portal

A cloud-connected **Technician Field Maintenance Portal** built with **React.js** and **Firebase** for authorized field technicians to monitor street light grid status, receive instant work assignments from the Admin Portal, and submit live repair updates (`DONE`).

## Features
- **Authorized Technician Access:** Restricted login verifying Technician IDs (e.g., `TC001`) and registered emails against the Admin's live `tech_roster` in Cloud Firestore.
- **Overview Dashboard:** Displays real-time metrics (**Total Street Light**, **Lights ON**, **Light OFF**, and **Energy Consumption** in `kWh`), a **Lights ON by Zone Bar Graph**, and an **Energy Trend Line Chart**.
- **My Assigned Work & Live Sync:** Lists fault repairs assigned by the Admin and updates `fault_tasks`, `street_lights`, and `tech_roster` in real time when marked **`DONE`**.
- **Real-Time Notifications:** Triggers instant browser desktop alerts, audio chimes, and in-app banners whenever new fault work is assigned.
- **All Technicians & Light Grid:** Live view of all Admin-registered technicians and pole-by-pole operational status (`ON`, `OFF`, `FAULT`).

## Tech Stack
- **Frontend:** React.js
- **Backend & Database:** Firebase Authentication & Cloud Firestore (`smart-streetlight-b3874`)

## Run Locally
```bash
cd dashboard-with-login
npm install
npm start
```
