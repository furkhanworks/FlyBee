const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Tour = require('./models/Tour');
const Hotel = require('./models/Hotel');
const Bus = require('./models/Bus');

dotenv.config();
connectDB();

const tours = [
  { name: 'Goa Beach Tour', location: 'Goa, India', duration: '3 Nights / 4 Days', price: 15000, description: 'Enjoy the sunny beaches of Goa.', images: ['/images/goa.jpg'], itinerary: [{day: 1, title: 'Arrival', description: 'Arrive in Goa'}] },
  { name: 'Manali Honeymoon Package', location: 'Manali, Himachal Pradesh', duration: '4 Nights / 5 Days', price: 25000, description: 'Romantic getaway in the mountains.', images: ['/images/manali.jpg'], itinerary: [{day: 1, title: 'Arrival', description: 'Arrive in Manali'}] },
];

const hotels = [
    { name: 'Taj Palace', city: 'Delhi', rating: 5, pricePerNight: 12000, amenities: ['WiFi', 'Pool', 'Restaurant'], images: ['/images/tajhotel.jpg'] },
    { name: 'The Leela Palace', city: 'Delhi', rating: 5, pricePerNight: 15000, amenities: ['WiFi', 'Pool', 'Restaurant', 'Spa'], images: ['/images/tajhotel.jpg'] },
    { name: 'The Oberoi', city: 'Mumbai', rating: 5, pricePerNight: 18000, amenities: ['WiFi', 'Pool', 'Restaurant', 'Gym'], images: ['/images/tajhotel.jpg'] },
    { name: 'Rambagh Palace', city: 'Jaipur', rating: 5, pricePerNight: 20000, amenities: ['WiFi', 'Pool', 'Restaurant', 'Spa', 'Parking'], images: ['/images/tajhotel.jpg'] },
    { name: 'W Goa', city: 'Goa', rating: 4, pricePerNight: 10000, amenities: ['WiFi', 'Pool', 'Beach Access'], images: ['/images/goa.jpg'] },
];

const buses = [
    { busName: 'VRL Travels', busNumber: 'KA-01-F-1234', from: 'Bangalore', to: 'Hyderabad', departureTime: new Date(), arrivalTime: new Date(), busType: 'AC', ticketPrice: 1250, totalSeats: 40, availableSeats: 40 },
    { busName: 'KSRTC', busNumber: 'KA-01-F-5678', from: 'Bangalore', to: 'Hyderabad', departureTime: new Date(), arrivalTime: new Date(), busType: 'Non-AC', ticketPrice: 950, totalSeats: 40, availableSeats: 40 },
];

const seedDB = async () => {
    await Tour.deleteMany({});
    await Hotel.deleteMany({});
    await Bus.deleteMany({});
    await Tour.insertMany(tours);
    await Hotel.insertMany(hotels);
    await Bus.insertMany(buses);
    console.log('Data Imported!');
    process.exit();
};

seedDB();
