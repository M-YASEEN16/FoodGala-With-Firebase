import { auth, db } from "../config/firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

/**
 * ROUTE GUARD SYSTEM
 * Protects pages based on authentication and role
 */

const requiredRole = document.body.dataset.role;

// Centralized page routes
const ROUTES = {
    login: "/auth/login.html",
    pending: "/pending.html",
    userDashboard: "/user/home.html",
    vendorDashboard: "/vendor/dashboard.html",
    adminDashboard: "/admin/dashboard.html"
};

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        console.warn("⛔ No active user. Redirecting...");
        redirectTo(ROUTES.login);
        return;
    }

    try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
            console.error("❌ Authenticated but no user profile found.");
            redirectTo(ROUTES.login);
            return;
        }

        const { role, isVerified } = userSnap.data();
        console.log(`👤 ${user.email} | Role: ${role} | Verified: ${isVerified}`);

        // Page Access Check
        if (!hasAccess(requiredRole, role, isVerified)) {
            console.warn("⛔ Access Denied. Redirecting...");
            redirectBasedOnRole(role, isVerified);
            return;
        }

        console.log("✅ Access Granted");

    } catch (error) {
        console.error("🔥 Route Guard Error:", error);
        redirectTo(ROUTES.login);
    }
});

function hasAccess(required, role, isVerified) {
    switch (required) {
        case "admin": return role === "admin";
        case "vendor": return role === "vendor" && isVerified;
        case "user": return ["user", "admin", "vendor"].includes(role);
        default: return false;
    }
}

function redirectTo(url) {
    window.location.href = window.location.origin + url;
}

function redirectBasedOnRole(role, isVerified) {
    switch (role) {
        case "admin": redirectTo(ROUTES.adminDashboard); break;
        case "vendor":
            redirectTo(isVerified ? ROUTES.vendorDashboard : ROUTES.pending);
            break;
        default: redirectTo(ROUTES.userDashboard);
    }
}
