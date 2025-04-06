const express = require('express');
const Booking = require('../Models/Booking');
const nodemailer = require('nodemailer'); // Import nodemailer
const router = express.Router();

// Create a transporter for nodemailer
const transporter = nodemailer.createTransport({
  service: 'Gmail', // You can use other email services
  auth: {
    user: process.env.EMAIL, // Your email address
    pass: process.env.EMAIL_PASSWORD, // Your email password
  },
});

// Create a new booking
router.post('/', async (req, res) => {
  const {
    userName,
    userEmail,
    carName,
    carModel,
    pricePerHour,
    startDateTime,
    endDateTime,
    totalPrice,
  } = req.body;

  try {
    // Check if the vehicle is already booked for the selected date range
    const existingBooking = await Booking.findOne({
      carName,
      $or: [
        {
          startDateTime: { $lt: endDateTime },
          endDateTime: { $gt: startDateTime },
        },
      ],
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'This vehicle is already booked for the selected time.' });
    }

    // If no overlap, proceed with saving the booking
    const newBooking = new Booking({
      userName,
      userEmail,
      carName,
      carModel,
      pricePerHour,
      startDateTime,
      endDateTime,
      totalPrice,
    });

    const savedBooking = await newBooking.save();

    // Send confirmation email
    const mailOptions = {
      from: process.env.EMAIL,
      to: userEmail,
      subject: 'Booking Confirmation',
      text: `Dear ${userName},\n\nYour booking for the vehicle ${carName} (${carModel}) has been confirmed. Below are the booking details:\n\nStart Date and Time: ${startDateTime}\nEnd Date and Time: ${endDateTime}\nTotal Price: Rs ${totalPrice}\n\nThank you for choosing our service.\n\nBest regards,\nSajilo Rental`,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error('Error sending email:', error);
      } else {
        console.log('Email sent: ' + info.response);
      }
    });

    res.status(201).json({ message: 'Booking successful', booking: savedBooking });
  } catch (error) {
    console.error('Error saving booking:', error);
    res.status(500).json({ message: 'Error saving booking', error });
  }
});

// Check vehicle availability
router.post('/check', async (req, res) => {
  const { carName, startDateTime, endDateTime } = req.body;

  try {
    const existingBooking = await Booking.findOne({
      carName,
      $or: [
        {
          startDateTime: { $lt: endDateTime },
          endDateTime: { $gt: startDateTime },
        },
      ],
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'This vehicle is already booked for the selected time.' });
    }

    res.status(200).json({ message: 'Vehicle is available for booking.' });
  } catch (error) {
    console.error('Error checking availability:', error);
    res.status(500).json({ message: 'Error checking availability', error });
  }
});

// Fetch all bookings
router.get('/', async (req, res) => {
  try {
    const bookings = await Booking.find();
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'Failed to fetch bookings', error });
  }
});

// Fetch bookings for a specific user by email
router.get('/:userEmail', async (req, res) => {
  const { userEmail } = req.params;
  try {
    const bookings = await Booking.find({ userEmail });
    if (bookings.length === 0) {
      return res.status(404).json({ message: 'No bookings found for this user.' });
    }
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings for user:', error);
    res.status(500).json({ message: 'Failed to fetch bookings', error });
  }
});

// Delete a booking by ID
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const deletedBooking = await Booking.findByIdAndDelete(id);
    if (!deletedBooking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    res.json({ message: 'Booking deleted successfully.' });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({ message: 'Failed to delete booking', error });
  }
});

module.exports = router;
