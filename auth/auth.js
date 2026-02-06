import { auth, db, googleProvider } from "../config/firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// DOM Elements
const signupForm = document.getElementById("signup-form");
const loginForm = document.getElementById("login-form");
const googleBtn = document.getElementById("google-btn");

/* =======================
   SIGNUP
======================= */
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = signupForm.email.value;
    const password = signupForm.password.value;
    const confirmPassword = signupForm["confirm-password"].value;
    const role = document.querySelector('input[name="role"]:checked')?.value || "user";
    const submitBtn = signupForm.querySelector("button");

    if (password !== confirmPassword) {
      Swal.fire("Error", "Passwords do not match", "error");
      return;
    }

    setLoading(submitBtn, true);

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);

      await setDoc(doc(db, "users", cred.user.uid), {
        email,
        role,
        isVerified: role === "user",
        createdAt: serverTimestamp()
      });

      Swal.fire({
        icon: "success",
        title: "Account Created",
        timer: 1200,
        showConfirmButton: false
      }).then(() => {
        handleRedirect(role, role === "user");
      });

    } catch (error) {
      let msg = "Signup failed";
      if (error.code === "auth/email-already-in-use") msg = "Email already registered";
      if (error.code === "auth/weak-password") msg = "Password must be at least 6 characters";
      Swal.fire("Error", msg, "error");
    } finally {
      setLoading(submitBtn, false);
    }
  });
}

/* =======================
   LOGIN
======================= */
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = loginForm.email.value;
    const password = loginForm.password.value;
    const submitBtn = loginForm.querySelector("button");

    setLoading(submitBtn, true);

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      await checkUserAndRedirect(cred.user);
    } catch (error) {
      let msg = "Login failed";
      if (error.code === "auth/user-not-found") msg = "User not found";
      if (error.code === "auth/wrong-password") msg = "Incorrect password";
      Swal.fire("Error", msg, "error");
    } finally {
      setLoading(submitBtn, false);
    }
  });
}

/* =======================
   GOOGLE LOGIN
======================= */
if (googleBtn) {
  googleBtn.addEventListener("click", async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        await setDoc(ref, {
          email: user.email,
          role: "user",
          isVerified: true,
          createdAt: serverTimestamp()
        });
        handleRedirect("user", true);
      } else {
        const data = snap.data();
        handleRedirect(data.role, data.isVerified);
      }

    } catch {
      Swal.fire("Error", "Google login failed", "error");
    }
  });
}

/* =======================
   HELPERS
======================= */
async function checkUserAndRedirect(user) {
  const snap = await getDoc(doc(db, "users", user.uid));
  if (!snap.exists()) {
    Swal.fire("Error", "Profile not found", "error");
    return;
  }
  const data = snap.data();
  handleRedirect(data.role, data.isVerified);
}

function handleRedirect(role, isVerified) {
  if (role === "admin") location.href = "../admin/dashboard.html";
  else if (role === "vendor")
    location.href = isVerified ? "../vendor/dashboard.html" : "../pending.html";
  else location.href = "../user/home.html";
}

function setLoading(btn, state) {
  if (state) {
    btn.dataset.text = btn.innerHTML;
    btn.innerHTML = "Loading...";
    btn.disabled = true;
  } else {
    btn.innerHTML = btn.dataset.text;
    btn.disabled = false;
  }
}
