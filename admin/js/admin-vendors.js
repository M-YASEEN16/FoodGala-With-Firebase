/* =============================================
   ADMIN VENDORS MODULE
   Fetches and manages vendors from Firestore
   Approve / Reject functionality
   ============================================= */

import { db } from "../../config/firebase-config.js";
import {
    collection,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

let vendors = [];
const vendorTableBody = document.getElementById('vendor-table-body');

document.addEventListener("DOMContentLoaded", fetchVendors);

function fetchVendors() {
    const vendorsRef = collection(db, "users");
    const q = query(vendorsRef, where("role", "==", "vendor"), orderBy("createdAt", "desc"));

    onSnapshot(q, snapshot => {
        vendors = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderVendorsTable();
        updateDashboardStats();
    }, error => {
        console.error("Error fetching vendors:", error);
        if (vendorTableBody) {
            vendorTableBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-danger">Failed to load vendors.</td></tr>`;
        }
    });
}

function renderVendorsTable() {
    if (!vendorTableBody) return;

    if (vendors.length === 0) {
        vendorTableBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted"><i class="fas fa-store fa-2x mb-2 opacity-25 d-block"></i>No vendors found.</td></tr>`;
        return;
    }

    vendorTableBody.innerHTML = vendors.map(vendor => {
        const dateStr = vendor.createdAt ? new Date(vendor.createdAt.seconds * 1000).toLocaleDateString('en-US') : 'N/A';
        const isVerified = vendor.isVerified;

        return `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar-initial me-3" style="background: var(--primary-color);">${vendor.email?.charAt(0).toUpperCase() || 'V'}</div>
                        <div>
                            <p class="fw-bold mb-0">${vendor.name || vendor.email?.split('@')[0] || 'Vendor'}</p>
                        </div>
                    </div>
                </td>
                <td>${vendor.email || 'N/A'}</td>
                <td>
                    <span class="badge rounded-pill ${isVerified ? 'bg-success' : 'bg-warning text-dark'}">
                        ${isVerified ? 'Verified' : 'Pending'}
                    </span>
                </td>
                <td class="text-muted small">${dateStr}</td>
                <td>
                    ${!isVerified ? `
                        <button class="btn btn-sm btn-outline-success me-1" onclick="approveVendor('${vendor.id}')">
                            <i class="fas fa-check"></i> Approve
                        </button>
                    ` : ''}
                    <button class="btn btn-sm btn-outline-danger" onclick="rejectVendor('${vendor.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function updateDashboardStats() {
    const totalVendorsEl = document.getElementById('total-vendors');
    const pendingVendorsEl = document.getElementById('pending-vendors');

    if (totalVendorsEl) totalVendorsEl.innerText = vendors.length;
    if (pendingVendorsEl) pendingVendorsEl.innerText = vendors.filter(v => !v.isVerified).length;
}

// Global Actions
window.approveVendor = async function (vendorId) {
    const btn = document.querySelector(`[onclick="approveVendor('${vendorId}')"]`);
    try {
        const result = await Swal.fire({
            title: 'Approve Vendor?',
            text: "This will grant them access to the vendor dashboard.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#009d63',
            confirmButtonText: 'Yes, Approve'
        });

        if (result.isConfirmed) {
            if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>'; }
            await updateDoc(doc(db, "users", vendorId), { isVerified: true });
            Swal.fire({ icon: 'success', title: 'Vendor Approved!', timer: 1500, showConfirmButton: false });
        }
    } catch (e) {
        console.error(e);
        Swal.fire('Error', 'Failed to approve vendor.', 'error');
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-check"></i> Approve'; }
    }
};

window.rejectVendor = async function (vendorId) {
    const btn = document.querySelector(`[onclick="rejectVendor('${vendorId}')"]`);
    try {
        const result = await Swal.fire({
            title: 'Delete Vendor?',
            text: "This action cannot be undone!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#FF6B6B',
            confirmButtonText: 'Yes, Delete'
        });

        if (result.isConfirmed) {
            if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>'; }
            await deleteDoc(doc(db, "users", vendorId));
            Swal.fire({ icon: 'success', title: 'Vendor Deleted!', timer: 1500, showConfirmButton: false });
        }
    } catch (e) {
        console.error(e);
        Swal.fire('Error', 'Failed to delete vendor.', 'error');
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-trash"></i>'; }
    }
};
