# GarageGo updated project

## Apply the update
1. Back up your current project folder.
2. Copy these updated files into the matching locations.
3. Keep your own `src/services/firebase.js` configuration. Do not replace it with another project's configuration.
4. Install/check packages with `npx expo install` if needed, then run `npx expo start -c`.
5. Publish `firestore.rules` in Firebase Console > Firestore Database > Rules.

## Roles
- Customer and Owner can register from the app.
- Admin is NOT selectable in registration. Admin access requires the Firebase Auth custom claim `admin: true`, assigned securely using a trusted Firebase Admin SDK environment (for example a protected Cloud Function or local admin script). Never put a service-account private key in the mobile app.

## Owner workflow
1. Register as Garage Owner.
2. Log in; the app opens Owner Dashboard.
3. Submit garage details. New garages are created with `pending` status.
4. Admin approves the garage; it then appears in customer garage search/map.
5. Owner can edit own garage details and handle its bookings.

## Existing sample garage
The sample Singh Garage document created earlier should have an `ownerId` matching a real owner UID to be managed in Owner Dashboard. Its current `ownerId: "test-owner"` is not a valid Firebase user UID. Existing active customer listing remains supported.

## Important security note
The admin custom claim must be provisioned outside the client. Owner-created garages are pending until admin approval. Test the rules in Firebase Emulator before production deployment; Firestore rules are security-sensitive and query constraints must match the access conditions.
