// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "trading-accounts-manager",
  appId: "1:737339122951:web:6780ae9eed67bd9a64d1a2",
  storageBucket: "trading-accounts-manager.firebasestorage.app",
  apiKey: "AIzaSyDBiiiJlRr9xuoa3xHbizO_Q8j1JPIo4wU",
  authDomain: "trading-accounts-manager.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "737339122951"
};


// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
