/* =============================================
   ADMIN MAIN MODULE
   Handles navigation, logout, dashboard widgets
   ============================================= */

import { auth } from "../../config/firebase-config.js";
import { signOut } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {
    setupNavigation();
    setupLogout();
    renderDashboardWidgets();
});

// Navigation between sections
function setupNavigation() {
    const navLinks = document.querySelectorAll('[data-section]');
    const sections = document.querySelectorAll('.section-content');
    const pageTitle = document.getElementById('page-title');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.dataset.section;

            // Update active state
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Show target section
            sections.forEach(section => {
                section.classList.add('d-none');
                if (section.id === targetId) {
                    section.classList.remove('d-none');
                    section.classList.add('fade-in');
                }
            });

            // Update page title
            if (pageTitle) {
                pageTitle.textContent = link.textContent.trim();
            }
        });
    });
}

// Logout functionality
function setupLogout() {
    const logoutBtn = document.getElementById('logout-btn');
    const logoutDropdown = document.getElementById('logout-dropdown');

    const handleLogout = async () => {
        try {
            const result = await Swal.fire({
                title: 'Logout?',
                text: "You will be signed out of your account.",
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#FF6B6B',
                confirmButtonText: 'Yes, Logout'
            });

            if (result.isConfirmed) {
                await signOut(auth);
                localStorage.removeItem('isLoggedIn');
                window.location.href = '../auth/login.html';
            }
        } catch (error) {
            console.error("Logout error:", error);
            Swal.fire('Error', 'Failed to logout.', 'error');
        }
    };

    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    if (logoutDropdown) logoutDropdown.addEventListener('click', handleLogout);
}

// Dashboard widgets
function renderDashboardWidgets() {
    const widgetsContainer = document.getElementById('dashboard-widgets');
    if (!widgetsContainer) return;

    widgetsContainer.innerHTML = `
        <div class="col-md-3">
            <div class="p-3 bg-white shadow-sm d-flex justify-content-around align-items-center rounded widget-card">
                <div>
                    <h3 class="fs-2 fw-bold" id="total-users">0</h3>
                    <p class="fs-6 text-muted mb-0">Total Users</p>
                </div>
                <i class="fas fa-users fs-1 primary-text border rounded-full secondary-bg p-3"></i>
            </div>
        </div>
        <div class="col-md-3">
            <div class="p-3 bg-white shadow-sm d-flex justify-content-around align-items-center rounded widget-card">
                <div>
                    <h3 class="fs-2 fw-bold" id="total-vendors">0</h3>
                    <p class="fs-6 text-muted mb-0">Total Vendors</p>
                </div>
                <i class="fas fa-store fs-1 primary-text border rounded-full secondary-bg p-3"></i>
            </div>
        </div>
        <div class="col-md-3">
            <div class="p-3 bg-white shadow-sm d-flex justify-content-around align-items-center rounded widget-card">
                <div>
                    <h3 class="fs-2 fw-bold text-warning" id="pending-vendors">0</h3>
                    <p class="fs-6 text-muted mb-0">Pending</p>
                </div>
                <i class="fas fa-clock fs-1 text-warning border rounded-full bg-warning-subtle p-3"></i>
            </div>
        </div>
        <div class="col-md-3">
            <div class="p-3 bg-white shadow-sm d-flex justify-content-around align-items-center rounded widget-card">
                <div>
                    <h3 class="fs-2 fw-bold text-success" id="total-orders">0</h3>
                    <p class="fs-6 text-muted mb-0">Orders</p>
                </div>
                <i class="fas fa-shopping-bag fs-1 text-success border rounded-full bg-success-subtle p-3"></i>
            </div>
        </div>
    `;
}
