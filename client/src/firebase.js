
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBH5PQoW6J_MHAuotH93yoQKjsyHUqm4mw",
  authDomain: "easydo-6a2ad.firebaseapp.com",
  projectId: "easydo-6a2ad",
  storageBucket: "easydo-6a2ad.firebasestorage.appT",
  messagingSenderId: "478475584016",
  appId: "1:478475584016:web:5aba2a25cfca836ea60095",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);