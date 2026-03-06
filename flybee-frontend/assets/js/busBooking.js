// Bus Booking Logic
async function fetchBuses() {
    const resultsContainer = document.getElementById('resultsContainer');
    const searchSummary = document.getElementById('searchSummary');
    const urlParams = new URLSearchParams(window.location.search);
    
    const from = urlParams.get('from') || 'Bangalore';
    const to = urlParams.get('to') || 'Hyderabad';
    const date = urlParams.get('date') || new Date().toISOString().split('T')[0];
    
    searchSummary.textContent = `${from} → ${to} | ${date}`;

    try {
        const buses = await apiRequest(`/admin/buses?from=${from}&to=${to}`, 'GET');
        
        if (buses.length === 0) {
            resultsContainer.innerHTML = '<div class="alert alert-info">No buses found for this route.</div>';
            return;
        }

        resultsContainer.innerHTML = '';
        buses.forEach(bus => {
            const card = document.createElement('div');
            card.className = 'card result-card mb-4 p-3';
            card.innerHTML = `
                <div class="row align-items-center">
                    <div class="col-md-3">
                        <h5 class="mb-1 fw-bold text-secondary">${bus.busName}</h5>
                        <small class="text-muted">${bus.busType}</small>
                        <div class="mt-2">
                            <span class="badge ${bus.availableSeats > 0 ? 'bg-success' : 'bg-danger'}">
                                ${bus.availableSeats} Seats left
                            </span>
                        </div>
                    </div>
                    <div class="col-md-2 text-center">
                        <h4 class="mb-0">${new Date(bus.departureTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</h4>
                        <small class="text-muted">${bus.from}</small>
                    </div>
                    <div class="col-md-2 text-center">
                        <div class="text-muted"><i class="fas fa-bus text-primary"></i></div>
                        <small>Duration: ~8h</small>
                    </div>
                    <div class="col-md-2 text-center">
                        <h4 class="mb-0">${new Date(bus.arrivalTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</h4>
                        <small class="text-muted">${bus.to}</small>
                    </div>
                    <div class="col-md-3 text-center">
                        <div class="price-tag mb-2">₹${bus.ticketPrice}</div>
                        <button class="btn btn-primary w-100" 
                                ${bus.availableSeats === 0 ? 'disabled' : ''} 
                                onclick='initiateBusBooking(${JSON.stringify(bus)})'>
                            Book Now
                        </button>
                    </div>
                </div>
            `;
            resultsContainer.appendChild(card);
        });
    } catch (error) {
        showError('resultsContainer', 'Error loading buses: ' + error.message);
    }
}

async function initiateBusBooking(bus) {
    const seatNumber = 'S-' + Math.floor(Math.random() * bus.totalSeats + 1);
    const baseFare = bus.ticketPrice;
    const convenienceFee = 250;
    const gst = Math.round((baseFare + convenienceFee) * 0.18);
    const totalAmount = baseFare + convenienceFee + gst;

    const user = auth.getUser() || { name: 'Guest User', email: 'guest@example.com' };

    const bookingData = {
        itemId: bus._id,
        itemDetails: bus,
        type: 'Bus',
        customerName: user.name,
        customerEmail: user.email,
        from: bus.from,
        to: bus.to,
        travelDate: bus.departureTime,
        seatNumber: seatNumber,
        baseFare: baseFare,
        convenienceFee: convenienceFee,
        gst: gst,
        totalAmount: totalAmount
    };

    if (!auth.isLoggedIn()) {
        alert('Please login to book a ticket.');
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch('http://localhost:5001/api/admin/bookings/mock', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData)
        });
        const result = await response.json();
        
        localStorage.setItem('last_receipt', JSON.stringify({
            bookingId: result.bookingId,
            type: 'Bus',
            data: { ...bus, price: totalAmount },
            date: new Date().toLocaleDateString(),
            user: user
        }));

        alert('Booking request sent! Please wait for admin approval.');
        window.location.href = 'dashboard.html';
    } catch (error) {
        alert('Booking failed: ' + error.message);
    }
}

document.addEventListener('DOMContentLoaded', fetchBuses);
