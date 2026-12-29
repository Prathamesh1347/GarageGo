# GarageGo 🚗🏍️

**An automotive service marketplace for cars and two-wheelers.**

GarageGo is a React Native and Expo application designed to connect vehicle owners with garages and automotive service providers.

The project aims to make it easier to discover garages, explore services, book appointments and manage vehicle servicing.

## Project Vision

GarageGo is planned around three user roles:

- **Customer:** Find garages, explore services, book appointments and track service progress.
- **Garage Owner:** Manage garages, services, bookings and customer requests.
- **Admin:** Review garage applications and manage the platform.

## Technology Stack

- React Native
- Expo
- JavaScript
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- React Navigation
- AsyncStorage
- Expo Location
- React Native Maps
- Git and GitHub

## Development Journey

### Day 1 – Thursday, 24 December 2026
**Environment Setup and First Application Launch**

- Set up the React Native and Expo development environment.
- Created the initial project.
- Modified `App.js` to test the application.
- Successfully checked that the app could launch using Expo Go.

### Day 2 – Friday, 25 December 2026
**Project Structure and Customer Registration Interface**

- Created the initial folders and files using terminal commands.
- Explored Android Studio and attempted to configure an Android emulator.
- Switched to Expo Go because emulator setup was unsuccessful.
- Developed the initial customer registration interface.

### Day 3 – Saturday, 26 December 2026
**Firebase Integration and Customer Application Development**

- Integrated Firebase into the project.
- Resolved Firebase and AsyncStorage compatibility issues.
- Troubleshot initial customer registration and login problems.
- Successfully registered and logged in using a working test account.
- Developed customer-facing screens and connected them to Firebase.
- Started garage listing and garage details functionality.
- Configured garage information in Cloud Firestore.
- Explored location permissions and garage map functionality.

### Day 4 – Sunday, 27 December 2026
**Maps, Authentication and Three User Roles**

- Successfully displayed garage locations on the map.
- Completed the main customer-side application flow.
- Resolved a dependency installation issue using `npm install`.
- Implemented forgot-password functionality.
- Added logout functionality.
- Developed Customer, Garage Owner and Admin application flows.
- Created a separate Firebase Admin setup utility.
- Resolved missing user profile and Firebase Admin compatibility issues.
- Configured the admin account through Firebase.

### Day 5 – Monday, 28 December 2026
**UI/UX Improvements and Frontend Development**

- Explored multiple UI/UX design concepts.
- Reviewed visual references for the GarageGo application.
- Worked towards a consistent and polished frontend design.
- Received an updated frontend project version.
- Started testing the latest version and resolving remaining errors.

## Current Development Status

**Status: Actively in development**

Current priorities:

- Verify and stabilise the latest project version.
- Resolve remaining JavaScript and application errors.
- Improve customer, garage owner and admin experiences.
- Strengthen Firebase integration and security.
- Complete the booking and garage management workflows.

## Security

- Firebase Authentication is used for account authentication.
- Administrative permissions are intended to use secure Firebase custom claims.
- Firebase Admin service-account credentials must never be committed to GitHub.
- Firestore security rules must be configured to protect user and business data.

## Development Environment

- Windows
- Visual Studio Code
- PowerShell
- Expo Go
- Firebase Console
- Git and GitHub

---

*GarageGo – Making vehicle servicing more convenient.*