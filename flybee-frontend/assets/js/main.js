// API Base URL (Change to match your backend port if needed)
const API_BASE_URL = 'http://localhost:5001/api';

// --------------------------------------------------------------------------
// AUTHENTICATION & JWT HANDLING
// --------------------------------------------------------------------------
const auth = {
    getToken: () => localStorage.getItem('flybee_token'),
    setToken: (token) => localStorage.setItem('flybee_token', token),
    removeToken: () => localStorage.removeItem('flybee_token'),
    isLoggedIn: () => !!localStorage.getItem('flybee_token'),
    getUser: () => JSON.parse(localStorage.getItem('flybee_user')),
    setUser: (user) => localStorage.setItem('flybee_user', JSON.stringify(user)),
    logout: () => {
        auth.removeToken();
        localStorage.removeItem('flybee_user');
        window.location.href = 'login.html';
    }
};

// --------------------------------------------------------------------------
// API UTILITY FUNCTION
// --------------------------------------------------------------------------
async function apiRequest(endpoint, method = 'GET', data = null, requiresAuth = false) {
    const headers = {
        'Content-Type': 'application/json'
    };

    if (requiresAuth) {
        const token = auth.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
    }

    const config = {
        method,
        headers
    };

    if (data && method !== 'GET') {
        config.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.message || 'Something went wrong');
        }
        
        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// --------------------------------------------------------------------------
// SEARCH FORM HANDLING
// --------------------------------------------------------------------------
function initSearchForms() {
    const flightForm = document.getElementById('flightSearchForm');
    const trainForm = document.getElementById('trainSearchForm');
    const busForm = document.getElementById('busSearchForm');

    if (flightForm) {
        flightForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(flightForm);
            const query = new URLSearchParams(Object.fromEntries(formData)).toString();
            window.location.href = `flights.html?${query}`;
        });
    }

    if (trainForm) {
        trainForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(trainForm);
            const query = new URLSearchParams(Object.fromEntries(formData)).toString();
            window.location.href = `trains.html?${query}`;
        });
    }

    if (busForm) {
        busForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(busForm);
            const query = new URLSearchParams(Object.fromEntries(formData)).toString();
            window.location.href = `buses.html?${query}`;
        });
    }
}

// --------------------------------------------------------------------------
// BOOKING LOGIC
// --------------------------------------------------------------------------
function bookItem(type, item) {
    if (!auth.isLoggedIn()) {
        alert('Please login to continue with your booking.');
        window.location.href = 'login.html';
        return;
    }
    const user = auth.getUser() || { name: 'Guest', email: 'guest@example.com' };
    const baseFare = Number(item.price || item.pricePerNight || item.ticketPrice || 0);
    const convenienceFee = 250;
    const gst = (baseFare + convenienceFee) * 0.18;
    const totalAmount = baseFare + convenienceFee + gst;
    const travelDate = item.departure || item.departureTime || new Date().toISOString();
    const from = item.from || item.city || item.location || 'N/A';
    const to = item.to || item.city || item.location || 'N/A';
    const seatNumber = type === 'Bus' || type === 'Train' ? ('S-' + Math.floor(Math.random() * 40 + 1)) : 'NA';

    apiRequest('/bookings', 'POST', {
        type,
        itemId: item._id,
        itemDetails: item,
        customerName: user.name,
        customerEmail: user.email,
        from,
        to,
        travelDate,
        seatNumber,
        baseFare
    }, true).then((result) => {
        alert('Booking request submitted! Awaiting admin approval.');
        window.location.href = 'dashboard.html';
    }).catch(err => {
        alert('Booking failed: ' + err.message);
    });
}

// confirmBooking deprecated with real API

// --------------------------------------------------------------------------
// UI HELPERS
// --------------------------------------------------------------------------
function showLoader(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `
            <div class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2">Searching for best deals...</p>
            </div>
        `;
    }
}

function showError(containerId, message) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `
            <div class="alert alert-danger" role="alert">
                ${message}
            </div>
        `;
    }
}

// --------------------------------------------------------------------------
// INITIALIZATION
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    initSearchForms();
    
    // Check if redirecting from login after booking
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('redirect') === 'booking' && auth.isLoggedIn()) {
        confirmBooking();
    }
    
    // Update UI based on auth status
    const loginLink = document.getElementById('loginLink');
    const userDropdown = document.getElementById('userDropdown');
    
    if (auth.isLoggedIn()) {
        if (loginLink) loginLink.style.display = 'none';
        if (userDropdown) {
            userDropdown.style.display = 'block';
            const userName = document.getElementById('userName');
            if (userName) userName.textContent = auth.getUser().name;
        }
    } else {
        if (loginLink) loginLink.style.display = 'block';
        if (userDropdown) userDropdown.style.display = 'none';
    }
});
