// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA-HVN2U9bUf4mIQdoFRsKj4TEG73E-L_I",
  authDomain: "driveon-180ca.firebaseapp.com",
  projectId: "driveon-180ca",
  storageBucket: "driveon-180ca.firebasestorage.app",
  messagingSenderId: "859479992121",
  appId: "1:859479992121:web:d864344dd8461c6172eae8",
  measurementId: "G-RVW2VVG6D8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and export it
export const auth = getAuth(app);