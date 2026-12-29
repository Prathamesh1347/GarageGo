const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const serviceAccount = require("./serviceAccountKey.json");

initializeApp({ credential: cert(serviceAccount) });
const uid = process.argv[2];

async function main() {
  if (!uid) {
    console.error("Usage: npm run make-admin -- FIREBASE_AUTH_UID");
    process.exitCode = 1;
    return;
  }
  try {
    const user = await getAuth().getUser(uid);
    await getAuth().setCustomUserClaims(uid, { ...(user.customClaims || {}), admin: true });
    console.log("Admin permission granted.");
    console.log("Email:", user.email || "(no email)");
    console.log("UID:", user.uid);
    console.log("Log out and log back in to refresh the custom claim.");
  } catch (error) {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;
  }
}
main();
