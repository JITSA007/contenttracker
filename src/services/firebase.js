// src/services/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDEoYyBultYWl-pjVq-lRFDG_hHCMVohMw",
  authDomain: "faculty-content-tracker.firebaseapp.com",
  projectId: "faculty-content-tracker",
  storageBucket: "faculty-content-tracker.firebasestorage.app",
  messagingSenderId: "821434727509",
  appId: "1:821434727509:web:b383af6975b0961d5228dc"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Database (Firestore)
export const db = getFirestore(app);

export default app;