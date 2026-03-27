// Import the functions you need from the SDKs you need
import { getAuth } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBecnpb7PTFXwUQzrE7Fxcf8CwXS3mj-PA",
  authDomain: "projeto-firebase-15bfc.firebaseapp.com",
  projectId: "projeto-firebase-15bfc",
  storageBucket: "projeto-firebase-15bfc.firebasestorage.app",
  messagingSenderId: "260870004284",
  appId: "1:260870004284:web:a2746e1597d825e2666d39",
  measurementId: "G-NMM5X9MY6N"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
