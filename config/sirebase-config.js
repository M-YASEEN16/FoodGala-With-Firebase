// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// TODO: Replace the following with your app's Firebase project configuration
// You can get this from the Firebase Console -> Project Settings -> General -> Your Apps
 const firebaseConfig = {
    apiKey: "AIzaSyDrn900mvty_OyyYvXHWIVkWrvnvKWkPjE",
    authDomain: "food-application-9fe8b.firebaseapp.com",
    databaseURL: "https://food-application-9fe8b-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "food-application-9fe8b",
    storageBucket: "food-application-9fe8b.firebasestorage.app",
    messagingSenderId: "1057926045592",
    appId: "1:1057926045592:web:4372e83c5ed1503ee395ed"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export { auth, db, googleProvider };
