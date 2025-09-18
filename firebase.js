// firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBDNkxVUqCXnPB1dviu_pE2rKUu4h8RDqE",
  authDomain: "defecttracker-41d38.firebaseapp.com",
  projectId: "defecttracker-41d38",
  storageBucket: "defecttracker-41d38.firebasestorage.app", // console-ல ஓருமுறை சரிபார்த்து copy பண்ணுங்க
  messagingSenderId: "162829124739",
  appId: "1:162829124739:web:6a651f0de52f8e1b7507b6"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
