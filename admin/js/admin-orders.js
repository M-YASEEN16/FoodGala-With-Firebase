/* =============================================
   ADMIN ORDERS MODULE
   Fetches and manages orders from Firestore
   ============================================= */

import { db } from "../../config/firebase-config.js";
import { collection, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

let orders = [];
const ordersContent = document.getElementById('orders-content');

document.addEventListener("DOMContentLoaded", fetchOrders);

function fetchOrders() {
    const ordersRef = collection(db, "orders");
    const q = query(ordersRef, orderBy("createdAt", "desc"));

    onSnapshot(q, snapshot => {
        orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderOrdersSection();
        updateOrderStats();
    }, error => {
        console.error("Error fetching orders:", error);
        showError("Failed to fetch orders");
    });
}

function renderOrdersSection() {
    if (!ordersContent) return;

    const totalOrders = orders.length;
    const completedOrders = orders.filter(o => o.status === 'Completed').length;
    const pendingOrders = orders.filter(o => o.status === 'Pending').length;
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    ordersContent.innerHTML = `
        <!-- Order Stats -->
        <div class="row g-3 my-2 fade-in">
            <div class="col-md-3">
                <div class="p-3 bg-white shadow-sm d-flex justify-content-around align-items-center rounded widget-card">
                    <div>
                        <h3 class="fs-2 fw-bold primary-text">${totalOrders}</h3>
                        <p class="fs-6 text-muted mb-0">Total Orders</p>
                    </div>
                    <i class="fas fa-shopping-bag fs-1 primary-text border rounded-full secondary-bg p-3"></i>
                </div>
            </div>
            <div class="col-md-3">
                <div class="p-3 bg-white shadow-sm d-flex justify-content-around align-items-center rounded widget-card">
                    <div>
                        <h3 class="fs-2 fw-bold text-success">${completedOrders}</h3>
                        <p class="fs-6 text-muted mb-0">Completed</p>
                    </div>
                    <i class="fas fa-check-circle fs-1 text-success border rounded-full bg-success-subtle p-3"></i>
                </div>
            </div>
            <div class="col-md-3">
                <div class="p-3 bg-white shadow-sm d-flex justify-content-around align-items-center rounded widget-card">
                    <div>
                        <h3 class="fs-2 fw-bold text-warning">${pendingOrders}</h3>
                        <p class="fs-6 text-muted mb-0">Pending</p>
                    </div>
                    <i class="fas fa-clock fs-1 text-warning border rounded-full bg-warning-subtle p-3"></i>
                </div>
            </div>
            <div class="col-md-3">
                <div class="p-3 bg-white shadow-sm d-flex justify-content-around align-items-center rounded widget-card">
                    <div>
                        <h3 class="fs-2 fw-bold primary-text">$${totalRevenue.toFixed(2)}</h3>
                        <p class="fs-6 text-muted mb-0">Revenue</p>
                    </div>
                    <i class="fas fa-dollar-sign fs-1 primary-text border rounded-full secondary-bg p-3"></i>
                </div>
            </div>
        </div>

        <!-- Orders Table -->
        <div class="row my-4">
            <div class="col-12 d-flex justify-content-between align-items-center mb-3">
                <h3 class="fs-4 fw-bold">Order Management</h3>
            </div>
            <div class="col">
                <div class="bg-white rounded shadow-sm table-responsive fade-in">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="bg-light">
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Vendor</th>
                                <th>Items</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${orders.length > 0 ? orders.map(renderOrderRow).join('') : `
                                <tr>
                                    <td colspan="8" class="text-center py-5 text-muted">
                                        <i class="fas fa-box-open fa-3x mb-3 opacity-25 d-block"></i>
                                        No orders found.
                                    </td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

function renderOrderRow(order) {
    const isCompleted = order.status === 'Completed';
    const dateStr = order.createdAt ? new Date(order.createdAt.seconds * 1000).toLocaleDateString('en-US') : 'N/A';
    const itemsCount = Array.isArray(order.items) ? order.items.length : 0;

    return `
        <tr>
            <td class="fw-bold text-muted">#${order.id.substring(0, 8).toUpperCase()}</td>
            <td>${order.userEmail || 'N/A'}</td>
            <td>${order.vendorName || 'N/A'}</td>
            <td><span class="badge bg-light text-dark border">${itemsCount} item${itemsCount !== 1 ? 's' : ''}</span></td>
            <td class="fw-bold">$${Number(order.totalAmount || 0).toFixed(2)}</td>
            <td><span class="badge rounded-pill ${isCompleted ? 'bg-success' : 'bg-warning text-dark'}">${order.status}</span></td>
            <td class="text-muted small">${dateStr}</td>
            <td>
                ${!isCompleted ? `<button class="btn btn-sm btn-outline-success me-1" onclick="markOrderCompleted('${order.id}')"><i class="fas fa-check"></i></button>` : ''}
                <button class="btn btn-sm btn-outline-danger" onclick="deleteOrder('${order.id}')"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `;
}

function updateOrderStats() {
    const totalOrdersEl = document.getElementById('total-orders');
    if (totalOrdersEl) totalOrdersEl.innerText = orders.length;
}

function showError(msg) {
    if (ordersContent) {
        ordersContent.innerHTML = `<div class="text-center py-5"><i class="fas fa-exclamation-triangle fa-3x text-danger mb-3"></i><p class="text-danger">${msg}</p></div>`;
    }
}

// Global Actions
window.markOrderCompleted = async function (orderId) {
    try {
        const result = await Swal.fire({
            title: 'Complete Order?', icon: 'question', showCancelButton: true,
            confirmButtonColor: '#009d63', confirmButtonText: 'Yes, Complete'
        });
        if (result.isConfirmed) {
            await updateDoc(doc(db, "orders", orderId), { status: "Completed" });
            Swal.fire({ icon: 'success', title: 'Order Completed!', timer: 1500, showConfirmButton: false });
        }
    } catch (e) {
        console.error(e);
        Swal.fire('Error', 'Failed to update order.', 'error');
    }
};

window.deleteOrder = async function (orderId) {
    try {
        const result = await Swal.fire({
            title: 'Delete Order?', text: "Cannot undo!", icon: 'warning', showCancelButton: true,
            confirmButtonColor: '#FF6B6B', confirmButtonText: 'Yes, Delete'
        });
        if (result.isConfirmed) {
            await deleteDoc(doc(db, "orders", orderId));
            Swal.fire({ icon: 'success', title: 'Order Deleted!', timer: 1500, showConfirmButton: false });
        }
    } catch (e) {
        console.error(e);
        Swal.fire('Error', 'Failed to delete order.', 'error');
    }
};
