import { auth, db } from "../config/firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

/**
 * ==========================================
 *  ROUTE GUARD SYSTEM
 * ==========================================
 *  Protects pages based on:
 *  1. Authentication State (Logged in / Logged out)
 *  2. User Role (Admin / Vendor / User)
 *  3. Verification Status (For Vendors)
 * 
 *  Usage: 
 *  - Import this script as a module in your protected HTML pages.
 *  - Ensure your <body> tag has a data-role attribute:
 *    <body data-role="admin"> ...
 */

const requiredRole = document.body.dataset.role;

// Monitor Authentication State
onAuthStateChanged(auth, async (user) => {

    // STEP 1: Check if user is logged in
    if (!user) {
        console.warn("⛔ No active user found. Redirecting to Login...");
        redirectToLogin();
        return;
    }

    try {
        // STEP 2: Fetch User Role & Status from Firestore
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
            console.error("❌ User authenticated but no profile found in Firestore.");
            redirectToLogin();
            return;
        }

        const userData = userSnap.data();
        const { role, isVerified } = userData;

        console.log(`👤 User: ${user.email} | Role: ${role} | Verified: ${isVerified}`);

        // STEP 3: Check Access Permissions

        // --- Admin Pages Protection ---
        if (requiredRole === "admin") {
            if (role !== "admin") {
                console.warn("⛔ Access Denied: User is not an Admin.");
                redirectBasedOnRole(role, isVerified);
                return;
            }
        }

        // --- Vendor Pages Protection ---
        else if (requiredRole === "vendor") {
            if (role !== "vendor") {
                console.warn("⛔ Access Denied: User is not a Vendor.");
                redirectBasedOnRole(role, isVerified);
                return;
            }

            // Check if Vendor is Verified
            if (!isVerified) {
                console.warn("⚠️ Vendor account is pending verification.");
                window.location.href = "../pending.html";
                return;
            }
        }

        // --- User Pages Protection ---
        else if (requiredRole === "user") {
            // Usually, admins and vendors can also access user pages (as customers)
            // But if you want strict separation:
            if (!["user", "admin", "vendor"].includes(role)) {
                console.warn("⛔ Access Denied: Invalid Access.");
                redirectToLogin();
                return;
            }
        }

        // Access Granted
        console.log("✅ Access Granted.");

    } catch (error) {
        console.error("🔥 Route Guard Error:", error);
        redirectToLogin();
    }
});

/**
 * Redirects unauthorized users to the Login page.
 */
function redirectToLogin() {
    // Determine path depth or use absolute path if possible
    window.location.href = "../auth/login.html";
}

/**
 * Redirects users to their appropriate dashboard if they try to access a wrong area.
 */
function redirectBasedOnRole(role, isVerified) {
    if (role === "admin") {
        window.location.href = "../admin/dashboard.html";
    } else if (role === "vendor") {
        if (isVerified) {
            window.location.href = "../vendor/dashboard.html";
        } else {
            window.location.href = "../pending.html";
        }
    } else {
        window.location.href = "../user/home.html";
    }
}
