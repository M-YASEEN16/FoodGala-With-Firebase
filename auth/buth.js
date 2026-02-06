import { auth, db, googleProvider } from "../config/firebase-config.js";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import {
    doc,
    setDoc,
    getDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// DOM Elements
const signupForm = document.getElementById('signup-form');
const loginForm = document.getElementById('login-form');
const googleBtn = document.getElementById('google-btn');

// --- Signup Logic ---
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        // Get selected role: assumed radio buttons with name="role"
        const role = document.querySelector('input[name="role"]:checked')?.value || 'user';
        const submitBtn = signupForm.querySelector('button[type="submit"]');

        if (password !== confirmPassword) {
            Swal.fire("Error", "Passwords do not match!", "error");
            return;
        }

        // Loading State
        setLoading(submitBtn, true);

        try {
            // 1. Create Auth User
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // 2. Create Firestore Doc
            await setDoc(doc(db, "users", user.uid), {
                email: user.email,
                role: role,
                isVerified: role === 'user', // Users auto-verified, Vendors need approval
                createdAt: serverTimestamp()
            });

            Swal.fire({
                icon: "success",
                title: "Account Created!",
                text: "Redirecting...",
                timer: 1500,
                showConfirmButton: false
            }).then(() => {
                handleRedirect(role, role === 'user'); // User is verified
            });

        } catch (error) {
            console.error("Signup Error:", error);
            Swal.fire("Error", error.message, "error");
        } finally {
            setLoading(submitBtn, false);
        }
    });
}

// --- Login Logic ---
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const submitBtn = loginForm.querySelector('button[type="submit"]');

        setLoading(submitBtn, true);

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            await checkUserAndRedirect(user);

        } catch (error) {
            console.error("Login Error:", error);
            let msg = "Invalid credentials";
            if (error.code === 'auth/user-not-found') msg = "User not found";
            if (error.code === 'auth/wrong-password') msg = "Invalid password";
            Swal.fire("Login Failed", msg, "error");
        } finally {
            setLoading(submitBtn, false);
        }
    });
}

// --- Google Sign-In ---
if (googleBtn) {
    googleBtn.addEventListener('click', async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;

            // Check if user doc exists
            const userDocRef = doc(db, "users", user.uid);
            const userDocSnap = await getDoc(userDocRef);

            if (!userDocSnap.exists()) {
                // Create default 'user' doc for Google Sign-in
                await setDoc(userDocRef, {
                    email: user.email,
                    role: "user",
                    isVerified: true,
                    createdAt: serverTimestamp()
                });
                // Redirect newly created user
                handleRedirect("user", true);
            } else {
                // Existing user - check role and redirect
                const userData = userDocSnap.data();
                handleRedirect(userData.role, userData.isVerified);
            }

        } catch (error) {
            console.error("Google Auth Error:", error);
            Swal.fire("Error", "Google Sign-In failed.", "error");
        }
    });
}

// --- Helper Functions ---

// Fetch user data and route
async function checkUserAndRedirect(user) {
    const userDocRef = doc(db, "users", user.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
        const data = userDocSnap.data();
        Swal.fire({
            icon: "success",
            title: "Welcome Back!",
            timer: 1000,
            showConfirmButton: false
        }).then(() => {
            handleRedirect(data.role, data.isVerified);
        });
    } else {
        Swal.fire("Error", "User data not found!", "error");
    }
}

// Redirect Logic
function handleRedirect(role, isVerified) {
    const basePath = window.location.origin; // Using absolute paths for safety
    // In scenarios without server (file://), standard relative paths might be better. 
    // We will use relative path assumptions based on folder structure.

    // We are likely in /auth/ directory, so we need to go up one level.
    // Adjust based on your deployment or simple relative path logic.

    let target = "../user/home.html";

    if (role === 'admin') {
        target = "../admin/dashboard.html";
    } else if (role === 'vendor') {
        if (isVerified) {
            target = "../vendor/dashboard.html";
        } else {
            target = "../pending.html";
        }
    } else {
        // user
        target = "../user/home.html";
    }

    try {
        window.location.assign(target);
    } catch (e) {
        console.error("Redirect failed", e);
        // Fallback for some environments
        window.location.href = target;
    }
}

function setLoading(btn, isLoading) {
    if (isLoading) {
        btn.dataset.originalText = btn.innerHTML;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Loading...';
        btn.disabled = true;
    } else {
        btn.innerHTML = btn.dataset.originalText;
        btn.disabled = false;
    }
}
