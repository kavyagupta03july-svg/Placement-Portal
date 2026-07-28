import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import fs from "fs";

const firebaseConfig = {
  apiKey: "AIzaSyCu18evNK86UdXJGX69mawxQjhFI3fhiCg",
  authDomain: "placement-portal-ac7b5.firebaseapp.com",
  projectId: "placement-portal-ac7b5",
  storageBucket: "placement-portal-ac7b5.firebasestorage.app",
  messagingSenderId: "582792230251",
  appId: "1:582792230251:web:6c8a92e98c1ac974c8482e"
};
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const dbData = JSON.parse(fs.readFileSync("db.json", "utf-8"));

async function seed() {
  try {
    await signInWithEmailAndPassword(auth, "tpo@example.com", "password123");
  } catch (e) {
    await createUserWithEmailAndPassword(auth, "tpo@example.com", "password123");
    await setDoc(doc(db, "users", auth.currentUser.uid), {
        name: "TPO Admin",
        email: "tpo@example.com",
        role: "tpo"
    });
  }

  console.log("Seeding jobs...");
  for (const job of dbData.jobs || []) {
    await setDoc(doc(db, "jobs", job.id), job);
  }
  console.log("Seeding applications...");
  for (const appDoc of dbData.applications || []) {
    await setDoc(doc(db, "applications", appDoc.id), appDoc);
  }
  console.log("Seeding interviews...");
  for (const interview of dbData.interviews || []) {
    await setDoc(doc(db, "interviews", interview.id), interview);
  }
  console.log("Seeding notifications...");
  for (const notif of dbData.notifications || []) {
    await setDoc(doc(db, "notifications", notif.id), notif);
  }
  
  if (dbData.analytics) {
     console.log("Seeding analytics...");
     await setDoc(doc(db, "analytics", "dashboard"), dbData.analytics);
  }
  console.log("Done.");
  process.exit(0);
}
seed();
