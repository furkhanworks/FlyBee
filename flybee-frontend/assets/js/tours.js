const API_URL = 'http://localhost:5001/api/tours';

document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('tourPackagesContainer');
    
    try {
        const response = await fetch(API_URL);
        const tours = await response.json();

        if (tours.length === 0) {
            // Mock data if backend is empty
            createMockTours();
            return;
        }

        renderTours(tours);
    } catch (error) {
        console.error('API Error:', error);
        container.innerHTML = "<p class='text-danger'>Server connection failed. Please check backend.</p>";
    }
});

function renderTours(tours) {
    const container = document.getElementById('tourPackagesContainer');
    container.innerHTML = '';
    tours.forEach(tour => {
        const card = document.createElement('div');
        card.className = 'col-md-4 mb-4';
        card.innerHTML = `
            <div class="card h-100 shadow-sm">
                <img src="http://localhost:5001${tour.images[0]}" class="card-img-top" alt="${tour.name}" style="height: 200px; object-fit: cover;">
                <div class="card-body">
                    <h5 class="card-title fw-bold">${tour.name}</h5>
                    <p class="card-text text-muted">${tour.duration}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="badge bg-primary">₹${tour.price.toLocaleString()}</span>
                        <button class="btn btn-sm btn-outline-secondary" onclick="showTourDetails('${tour._id}')">View Details</button>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

async function showTourDetails(tourId) {
    try {
        const response = await fetch(`${API_URL}/${tourId}`);
        const tour = await response.json();

        document.getElementById('tourModalTitle').textContent = tour.name;
        document.getElementById('tourModalLocation').textContent = tour.location;
        document.getElementById('tourModalDescription').textContent = tour.description;
        document.getElementById('tourModalPrice').textContent = `₹${tour.price.toLocaleString()}`;

        const carouselInner = document.getElementById('tourModalCarouselInner');
        carouselInner.innerHTML = tour.images.map((img, index) => `
            <div class="carousel-item ${index === 0 ? 'active' : ''}">
                <img src="${img}" class="d-block w-100" alt="...">
            </div>
        `).join('');

        const itineraryList = document.getElementById('tourModalItinerary');
        itineraryList.innerHTML = tour.itinerary.map(item => `
            <li class="list-group-item"><strong>Day ${item.day}:</strong> ${item.title}</li>
        `).join('');

        document.getElementById('bookTourBtn').onclick = async () => {
            if (!auth.isLoggedIn()) {
                alert('Please login to book a tour.');
                window.location.href = 'login.html';
                return;
            }
            try {
                const user = auth.getUser() || { name: 'Guest', email: 'guest@example.com' };
                const baseFare = Number(tour.price || 0);
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 7);
                const payload = {
                    type: 'Tour',
                    itemId: tour._id,
                    itemDetails: tour,
                    customerName: user.name,
                    customerEmail: user.email,
                    from: tour.location,
                    to: tour.location,
                    travelDate: tomorrow.toISOString(),
                    seatNumber: 'NA',
                    baseFare
                };
                await apiRequest('/bookings', 'POST', payload, true);
                alert('Tour booking request submitted! Awaiting admin approval.');
                window.location.href = 'dashboard.html';
            } catch (error) {
                alert('Booking failed: ' + error.message);
            }
        };

        new bootstrap.Modal(document.getElementById('tourDetailModal')).show();
    } catch (error) {
        console.error('Error fetching tour details:', error);
    }
}

async function createMockTours() {
    const mockTours = [
        { name: 'Goa Beach Tour', location: 'Goa, India', duration: '3 Nights / 4 Days', price: 15000, description: 'Enjoy the sunny beaches of Goa.', images: ['https://source.unsplash.com/800x600/?goa'], itinerary: [{day: 1, title: 'Arrival', description: 'Arrive in Goa'}] },
        { name: 'Manali Honeymoon Package', location: 'Manali, Himachal Pradesh', duration: '4 Nights / 5 Days', price: 25000, description: 'Romantic getaway in the mountains.', images: ['https://source.unsplash.com/800x600/?manali'], itinerary: [{day: 1, title: 'Arrival', description: 'Arrive in Manali'}] },
    ];
    // In a real scenario, you might POST these to the backend to populate the DB.
    renderTours(mockTours.map(t => ({...t, _id: 'mock'})));
}
