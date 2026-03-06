const API_URL = 'http://localhost:5001/api/hotels';

document.addEventListener('DOMContentLoaded', async () => {
    fetchHotels();

    const filterForm = document.getElementById('hotelFilterForm');
    if (filterForm) {
        filterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            fetchHotels();
        });
    }
});

async function fetchHotels() {
    const container = document.getElementById('hotelsContainer');
    container.innerHTML = `
        <div class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-2">Loading best hotels...</p>
        </div>
    `;

    const urlParams = new URLSearchParams(new FormData(document.getElementById('hotelFilterForm')));
    const queryString = urlParams.toString();

    try {
        const response = await fetch(`${API_URL}?${queryString}`);
        const hotels = await response.json();

        if (hotels.length === 0) {
            // Mock data if backend is empty
            createMockHotels();
            return;
        }

        renderHotels(hotels);
    } catch (error) {
        console.error('API Error:', error);
        container.innerHTML = "<p class='text-danger'>Server connection failed. Please check backend.</p>";
    }
}

function renderHotels(hotels) {
    const container = document.getElementById('hotelsContainer');
    container.innerHTML = '';
    hotels.forEach(hotel => {
        const card = document.createElement('div');
        card.className = 'col-md-4 mb-4';
        card.innerHTML = `
            <div class="card h-100 shadow-sm">
                <img src="http://localhost:5001${hotel.images[0]}" class="card-img-top" alt="${hotel.name}" style="height: 200px; object-fit: cover;">
                <div class="card-body">
                    <h5 class="card-title fw-bold">${hotel.name}</h5>
                    <p class="card-text text-muted">${hotel.city}</p>
                    <div class="mb-2">
                        ${'<i class="fas fa-star text-warning"></i>'.repeat(hotel.rating)}
                        ${'<i class="far fa-star text-warning"></i>'.repeat(5 - hotel.rating)}
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="badge bg-primary">₹${hotel.pricePerNight.toLocaleString()} / night</span>
                        <button class="btn btn-sm btn-primary" onclick="bookHotel('${hotel._id}')">Book Now</button>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

async function bookHotel(hotelId) {
    if (!auth.isLoggedIn()) {
        alert('Please login to book a hotel.');
        window.location.href = 'login.html';
        return;
    }
    try {
        const hotelRes = await fetch(`${API_URL}/${hotelId}`);
        const hotel = await hotelRes.json();
        const user = auth.getUser() || { name: 'Guest', email: 'guest@example.com' };
        const baseFare = Number(hotel.pricePerNight || 0);
        const convenienceFee = 250;
        const gst = (baseFare + convenienceFee) * 0.18;
        const totalAmount = baseFare + convenienceFee + gst;
        const today = new Date();
        today.setDate(today.getDate() + 1);
        const travelDate = today.toISOString();
        const payload = {
            type: 'Hotel',
            itemId: hotel._id,
            itemDetails: hotel,
            customerName: user.name,
            customerEmail: user.email,
            from: hotel.city,
            to: hotel.city,
            travelDate,
            seatNumber: 'NA',
            baseFare
        };
        await apiRequest('/bookings', 'POST', payload, true);
        alert('Hotel booking request submitted! Awaiting admin approval.');
        window.location.href = 'dashboard.html';
    } catch (error) {
        alert('Booking failed: ' + error.message);
    }
}

async function createMockHotels() {
    const mockHotels = [
        { name: 'Taj Palace', city: 'Delhi', rating: 5, pricePerNight: 12000, amenities: ['WiFi', 'Pool', 'Restaurant'], images: ['https://source.unsplash.com/800x600/?hotel-delhi'] },
        { name: 'The Leela Palace', city: 'Delhi', rating: 5, pricePerNight: 15000, amenities: ['WiFi', 'Pool', 'Restaurant', 'Spa'], images: ['https://source.unsplash.com/800x600/?luxury-hotel'] },
        { name: 'The Oberoi', city: 'Mumbai', rating: 5, pricePerNight: 18000, amenities: ['WiFi', 'Pool', 'Restaurant', 'Gym'], images: ['https://source.unsplash.com/800x600/?hotel-mumbai'] },
        { name: 'Rambagh Palace', city: 'Jaipur', rating: 5, pricePerNight: 20000, amenities: ['WiFi', 'Pool', 'Restaurant', 'Spa', 'Parking'], images: ['https://source.unsplash.com/800x600/?palace-hotel'] },
        { name: 'W Goa', city: 'Goa', rating: 4, pricePerNight: 10000, amenities: ['WiFi', 'Pool', 'Beach Access'], images: ['https://source.unsplash.com/800x600/?goa-hotel'] },
    ];
    // In a real scenario, you might POST these to the backend to populate the DB.
    renderHotels(mockHotels.map(h => ({...h, _id: 'mock'})));
}
