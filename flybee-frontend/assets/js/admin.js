// Admin Panel Logic
const ADMIN_API_URL = 'http://localhost:5001/api/admin';

let currentBookingId = null;

// --------------------------------------------------------------------------
// DATA FETCHING
// --------------------------------------------------------------------------
async function fetchAdminStats() {
    try {
        const stats = await apiRequest('/admin/stats', 'GET', null, true);
        document.getElementById('statRoutes').textContent = stats.totalBuses;
        document.getElementById('statPending').textContent = stats.pendingBookings;
        document.getElementById('statConfirmed').textContent = stats.confirmedBookings;
        document.getElementById('statRevenue').textContent = `₹${stats.totalRevenue.toLocaleString()}`;
    } catch (error) {
        console.error('Stats Error:', error);
    }
}

async function fetchBuses() {
    const tableBody = document.getElementById('busesTableBody');
    try {
        const buses = await apiRequest('/admin/buses', 'GET', null, true);
        tableBody.innerHTML = '';
        
        if (buses.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="8" class="text-center">No bus routes found.</td></tr>';
            return;
        }

        buses.forEach(bus => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${bus.busName}</td>
                <td>${bus.busNumber}</td>
                <td>${bus.from}</td>
                <td>${bus.to}</td>
                <td><span class="badge bg-info text-dark">${bus.busType}</span></td>
                <td>₹${bus.ticketPrice}</td>
                <td>${bus.availableSeats}/${bus.totalSeats}</td>
                <td>
                    <button class="btn btn-outline-danger btn-sm" onclick="deleteBus('${bus._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        tableBody.innerHTML = '<tr><td colspan="8" class="text-center text-danger">Error loading buses.</td></tr>';
    }
}

async function fetchBookings() {
    const tableBody = document.getElementById('bookingsTableBody');
    try {
        const bookings = await apiRequest('/admin/bookings', 'GET', null, true);
        tableBody.innerHTML = '';

        if (bookings.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" class="text-center">No bookings found.</td></tr>';
            return;
        }

        bookings.forEach(booking => {
            const row = document.createElement('tr');
            const statusClass = booking.status === 'Pending' ? 'bg-warning text-dark' : 
                              booking.status === 'Approved' || booking.status === 'Confirmed' ? 'bg-success' : 'bg-danger';
            
            // Safe access with defaults
            const customerName = booking.customerName || 'Guest';
            const customerEmail = booking.customerEmail || 'N/A';
            const from = booking.from || 'N/A';
            const to = booking.to || 'N/A';
            const totalAmount = typeof booking.totalAmount === 'number' ? `₹${booking.totalAmount.toLocaleString()}` : '₹0';

            row.innerHTML = `
                <td><strong>${booking.bookingId}</strong></td>
                <td>${customerName}<br><small class="text-muted">${customerEmail}</small></td>
                <td>${booking.type || 'N/A'}</td>
                <td>${from} → ${to}</td>
                <td>${totalAmount}</td>
                <td><span class="badge ${statusClass}">${booking.status || 'Pending'}</span></td>
                <td>
                    ${booking.status === 'Pending' ? 
                        `<button class="btn btn-primary btn-sm" onclick="openApproveModal('${booking._id}')">Review</button>` : 
                        `<button class="btn btn-outline-secondary btn-sm" onclick="openInvoicePreview('${booking.bookingId}')">
                            <i class="fas fa-file-invoice"></i> Bill
                        </button>`
                    }
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        tableBody.innerHTML = '<tr><td colspan="7" class="text-center text-danger">Error loading bookings.</td></tr>';
    }
}

// --------------------------------------------------------------------------
// ACTIONS
// --------------------------------------------------------------------------
async function handleAddBus(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        await apiRequest('/admin/buses', 'POST', data, true);
        alert('Bus route added successfully!');
        e.target.reset();
        bootstrap.Modal.getInstance(document.getElementById('addBusModal')).hide();
        fetchBuses();
        fetchAdminStats();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function deleteBus(id) {
    if (!confirm('Are you sure you want to delete this bus route?')) return;
    try {
        await apiRequest(`/admin/buses/${id}`, 'DELETE', null, true);
        fetchBuses();
        fetchAdminStats();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

function openApproveModal(id) {
    currentBookingId = id;
    new bootstrap.Modal(document.getElementById('approveModal')).show();
}

async function updateBookingStatus(status) {
    const remark = document.getElementById('adminRemark').value;
    try {
        const result = await apiRequest(`/admin/bookings/${currentBookingId}/status`, 'PUT', { status, adminRemark: remark }, true);
        alert(`Booking ${status.toLowerCase()} successfully!`);
        bootstrap.Modal.getInstance(document.getElementById('approveModal')).hide();
        document.getElementById('adminRemark').value = '';
        fetchBookings();
        fetchAdminStats();

        // If approved, automatically show the bill
        if (status === 'Approved') {
            openInvoicePreview(result.bookingId);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function openInvoicePreview(bookingId) {
    const modalContent = document.getElementById('invoicePreviewContent');
    const downloadBtn = document.getElementById('btnDownloadPDF');
    
    // Show modal first with loader
    const modal = new bootstrap.Modal(document.getElementById('invoiceModal'));
    modal.show();
    
    try {
        // We can use the existing bookings list if we have it, or fetch fresh
        const bookings = await apiRequest('/admin/bookings', 'GET', null, true);
        const booking = bookings.find(b => b.bookingId === bookingId);
        
        if (!booking) throw new Error('Booking not found');

        // Set download button action
        downloadBtn.onclick = () => downloadInvoice(bookingId);

        // Safe access for invoice preview
        const baseFare = typeof booking.baseFare === 'number' ? booking.baseFare : 0;
        const convenienceFee = typeof booking.convenienceFee === 'number' ? booking.convenienceFee : 0;
        const gst = typeof booking.gst === 'number' ? booking.gst : 0;
        const totalAmount = typeof booking.totalAmount === 'number' ? booking.totalAmount : 0;

        // Generate HTML preview
        modalContent.innerHTML = `
            <div class="receipt-container border-0 p-0">
                <div class="receipt-header text-center mb-4 pb-3 border-bottom">
                    <h3 class="fw-bold text-secondary mb-1">🐝 FlyBee</h3>
                    <p class="text-muted small mb-0">Official Booking Invoice</p>
                </div>

                <div class="row mb-4">
                    <div class="col-6">
                        <small class="text-muted d-block">Invoice No:</small>
                        <span class="fw-bold text-primary">${booking.invoiceNumber || 'N/A'}</span>
                    </div>
                    <div class="col-6 text-end">
                        <small class="text-muted d-block">Date:</small>
                        <span class="fw-bold">${new Date().toLocaleDateString()}</span>
                    </div>
                </div>

                <div class="row mb-4">
                    <div class="col-6">
                        <h6 class="text-muted text-uppercase small fw-bold">Customer</h6>
                        <p class="mb-0 fw-bold">${booking.customerName || 'Guest'}</p>
                        <p class="text-muted small">${booking.customerEmail || 'N/A'}</p>
                    </div>
                    <div class="col-6 text-end">
                        <h6 class="text-muted text-uppercase small fw-bold">Booking ID</h6>
                        <p class="mb-0 fw-bold">${booking.bookingId}</p>
                    </div>
                </div>

                <div class="card bg-light border-0 p-3 mb-4">
                    <div class="row text-center">
                        <div class="col-5">
                            <small class="text-muted d-block">From</small>
                            <span class="fw-bold">${booking.from || 'N/A'}</span>
                        </div>
                        <div class="col-2"><i class="fas fa-arrow-right text-primary"></i></div>
                        <div class="col-5">
                            <small class="text-muted d-block">To</small>
                            <span class="fw-bold">${booking.to || 'N/A'}</span>
                        </div>
                    </div>
                    <div class="text-center mt-2 pt-2 border-top">
                        <small class="text-muted">Type: ${booking.type || 'N/A'} | Seat: ${booking.seatNumber || 'N/A'}</small>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table table-sm table-borderless">
                        <tr>
                            <td>Base Fare</td>
                            <td class="text-end fw-bold">₹${baseFare.toLocaleString()}</td>
                        </tr>
                        <tr>
                            <td>Convenience Fee</td>
                            <td class="text-end fw-bold">₹${convenienceFee.toLocaleString()}</td>
                        </tr>
                        <tr>
                            <td>GST (18%)</td>
                            <td class="text-end fw-bold">₹${gst.toLocaleString()}</td>
                        </tr>
                        <tr class="border-top">
                            <td class="pt-2"><h5 class="fw-bold mb-0">Total Amount</h5></td>
                            <td class="text-end pt-2"><h4 class="fw-bold text-primary mb-0">₹${totalAmount.toLocaleString()}</h4></td>
                        </tr>
                    </table>
                </div>

                <div class="text-center mt-4 pt-3 border-top">
                    <p class="text-muted small mb-0">Payment Status: <span class="text-success fw-bold">PAID</span></p>
                    <p class="text-muted x-small">FlyBee Education Project - System Generated Invoice</p>
                </div>
            </div>
        `;
    } catch (error) {
        modalContent.innerHTML = `<div class="alert alert-danger">Failed to load invoice: ${error.message}</div>`;
    }
}

function downloadInvoice(bookingId) {
    window.open(`${ADMIN_API_URL}/invoice/${bookingId}`, '_blank');
}

// --------------------------------------------------------------------------
// INITIALIZATION
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    // Check if admin
    const user = auth.getUser();
    if (!auth.isLoggedIn() || (user && user.role !== 'admin')) {
        // For demo, we allow if user.name contains "Admin"
        if (!user || !user.name.includes('Admin')) {
            alert('Access Denied. Admin login required.');
            window.location.href = 'login.html';
            return;
        }
    }

    fetchAdminStats();
    fetchBuses();
    fetchBookings();

    const addBusForm = document.getElementById('addBusForm');
    if (addBusForm) addBusForm.addEventListener('submit', handleAddBus);
});
