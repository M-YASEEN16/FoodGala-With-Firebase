/* =============================================
   ADMIN USERS MODULE
   Fetches and displays users from Firestore
   ============================================= */

import { db } from "../../config/firebase-config.js";
import { collection, onSnapshot, query, where, orderBy } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

let users = [];
const userTableBody = document.getElementById('user-table-body');

document.addEventListener("DOMContentLoaded", fetchUsers);

function fetchUsers() {
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("role", "==", "user"), orderBy("createdAt", "desc"));

    onSnapshot(q, snapshot => {
        users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderUsersTable();
        updateDashboardStats();
    }, error => {
        console.error("Error fetching users:", error);
        if (userTableBody) {
            userTableBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-danger">Failed to load users.</td></tr>`;
        }
    });
}

function renderUsersTable() {
    if (!userTableBody) return;

    if (users.length === 0) {
        userTableBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted"><i class="fas fa-users fa-2x mb-2 opacity-25 d-block"></i>No users found.</td></tr>`;
        return;
    }

    userTableBody.innerHTML = users.map(user => {
        const dateStr = user.createdAt ? new Date(user.createdAt.seconds * 1000).toLocaleDateString('en-US') : 'N/A';
        return `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar-initial me-3">${user.email?.charAt(0).toUpperCase() || 'U'}</div>
                        <div>
                            <p class="fw-bold mb-0">${user.name || 'User'}</p>
                        </div>
                    </div>
                </td>
                <td>${user.email || 'N/A'}</td>
                <td><span class="badge bg-secondary">Customer</span></td>
                <td><span class="badge bg-success">Active</span></td>
                <td class="text-muted small">${dateStr}</td>
            </tr>
        `;
    }).join('');
}

function updateDashboardStats() {
    const totalUsersEl = document.getElementById('total-users');
    if (totalUsersEl) {
        totalUsersEl.innerText = users.length;
    }
}

// Export for use in other modules
window.usersData = users;
