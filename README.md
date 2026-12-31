# Smart Street Light — Technician Portal

A cloud-connected **Technician Field Maintenance Portal** built with **React** and **Firebase** for real-time street light fault tracking, GPS navigation, weather sensor simulation, and sending repair updates directly to the Admin Dashboard.

## Features
- **Technician Authentication:** Secure Login, Sign In, Forgot Password, and Google Sign-Up stored in Firestore (	echnicians).
- **Live Home Dashboard:** Displays active street light metrics, Energy Consumption (kWh), Zone Bar Graph, and hourly Energy Trend Line Chart.
- **Weather Sensor Simulation:** Interactive It is Gloomy control to test automated grid ON/OFF states across all 10 street lights (#90–#99).
- **Assigned Work & GPS Navigation:** Lists assigned field repairs with direct **Google Maps** coordinates (Visit Location) and real-time completion updates (Update Work to Admin (DONE)).
- **Light Grid Status:** Live view of all 10 street lights and GPS coordinates across Nizamabad zones.

## Tech Stack
- **Frontend:** React.js
- **Backend & Database:** Firebase Authentication & Cloud Firestore (smart-streetlight-b3874)

## Run Locally
``bash
cd dashboard-with-login
npm install
npm start
``
