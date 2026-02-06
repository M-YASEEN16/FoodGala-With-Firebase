// Firebase Core
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";

// Firebase Services
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyDrn900mvty_OyyYvXHWIVkWrvnvKWkPjE",
    authDomain: "food-application-9fe8b.firebaseapp.com",
    databaseURL: "https://food-application-9fe8b-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "food-application-9fe8b",
    storageBucket: "food-application-9fe8b.firebasestorage.app",
    messagingSenderId: "1057926045592",
    appId: "1:1057926045592:web:4372e83c5ed1503ee395ed"
  };
// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Services
const auth = getAuth(app);
const db = getFirestore(app);

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

// Export Services
export { auth, db, googleProvider };
