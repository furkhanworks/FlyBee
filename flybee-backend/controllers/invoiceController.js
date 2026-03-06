const PDFDocument = require('pdfkit');
const Booking = require('../models/Booking');

// @desc    Generate and download PDF invoice
// @route   GET /api/admin/invoice/:bookingId
// @access  Private/Admin
const generateInvoice = async (req, res) => {
    try {
        const booking = await Booking.findOne({ bookingId: req.params.bookingId });
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (booking.status !== 'Approved' && booking.status !== 'Confirmed') {
            return res.status(400).json({ message: 'Invoice can only be generated for approved/confirmed bookings' });
        }

        const doc = new PDFDocument({ margin: 50 });
        const filename = `Invoice_${booking.bookingId}.pdf`;

        res.setHeader('Content-disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-type', 'application/pdf');

        doc.pipe(res);

        // Header
        doc.fontSize(25).text('🐝 FlyBee', { align: 'center' });
        doc.fontSize(10).text('System-Generated Invoice', { align: 'center' }).moveDown();
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke().moveDown();

        // Invoice Info
        doc.fontSize(12).text(`Invoice Number: INV-${booking.bookingId}`, { align: 'left' });
        doc.text(`Booking ID: ${booking.bookingId}`, { align: 'left' });
        doc.text(`Date: ${new Date().toLocaleDateString()}`, { align: 'left' }).moveDown();

        // Customer Details
        doc.fontSize(14).text('Passenger Details', { underline: true });
        doc.fontSize(12).text(`Name: ${booking.customerName}`);
        doc.text(`Email: ${booking.customerEmail}`).moveDown();

        // Travel Details
        doc.fontSize(14).text('Travel Details', { underline: true });
        doc.fontSize(12).text(`Mode: ${booking.type}`);
        doc.text(`Route: ${booking.from} to ${booking.to}`);
        doc.text(`Date: ${new Date(booking.travelDate).toLocaleDateString()}`);
        doc.text(`Seat Number: ${booking.seatNumber}`).moveDown();

        // Fare Details
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke().moveDown();
        doc.fontSize(14).text('Fare Breakdown', { underline: true });
        doc.fontSize(12).text(`Base Fare: Rs. ${booking.baseFare.toFixed(2)}`);
        doc.text(`Convenience Fee: Rs. ${booking.convenienceFee.toFixed(2)}`);
        doc.text(`GST (18%): Rs. ${booking.gst.toFixed(2)}`);
        doc.fontSize(16).text(`Total Amount: Rs. ${booking.totalAmount.toFixed(2)}`, { bold: true }).moveDown();

        // Footer
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke().moveDown();
        doc.fontSize(10).text('Payment Status: Confirmed', { align: 'center' });
        doc.text('FlyBee Head Office: 123 Tech Park, Sector 45, Gurugram, India', { align: 'center' });
        doc.text('🎓 Disclaimer: This is a system-generated invoice for educational purposes.', { align: 'center', oblique: true });

        doc.end();
    } catch (error) {
        console.error('Invoice Error:', error);
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

module.exports = { generateInvoice };
