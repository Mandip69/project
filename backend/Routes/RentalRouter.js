const express = require('express');
const router = express.Router();
const Rental = require('../Models/Rental');
const nodemailer = require('nodemailer');
require('dotenv').config(); // Ensure you have environment variables loaded

// Configure nodemailer for sending emails
const transporter = nodemailer.createTransport({
  service: 'Gmail', // You can use other email providers like Outlook, Yahoo, etc.
  auth: {
    user: process.env.EMAIL, // Admin email (Receiver)
    pass: process.env.EMAIL_PASSWORD, // App Password (Generate from Gmail security settings)
  },
});

// Handle rental booking
router.post('/rent', async (req, res) => {
  try {
    const { service, pickUpLocation, dropOffLocation, pickUpDate, dropDate, userName, userEmail, estimatedPrice } = req.body;

    if (!service || !pickUpLocation || !dropOffLocation || !pickUpDate || !dropDate || !userName || !userEmail) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const newBooking = new Rental({
      service,
      pickUpLocation,
      dropOffLocation,
      pickUpDate: new Date(pickUpDate),
      dropDate: new Date(dropDate),
      userName,
      userEmail,
      estimatedPrice
    });

    await newBooking.save();

    // Send email notification to admin
    const mailOptions = {
      from: userEmail, // User's email who made the booking
      to: process.env.EMAIL, // Admin email address
      subject: `New Booking Request from ${userName}`,
      text: `
        Hello SajiloYatra,

        A new booking request has been made. Here are the details:

        - Customer Name: ${userName}
        - Customer Email: ${userEmail}
        - Vehicle Type: ${service}
        - Pickup Location: ${pickUpLocation}
        - Dropoff Location: ${dropOffLocation}
        - Pickup Date & Time: ${pickUpDate}
        - Drop-off Date & Time: ${dropDate}
        - :Estimated Price ${estimatedPrice}

        Please review and process the request.

        Regards,
        Rental System
      `,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error('Error sending email to admin:', error);
      } else {
        console.log('Admin email sent:', info.response);
      }
    });

    res.status(201).json({ message: 'Booking successful. Admin has been notified.', booking: newBooking });
  } catch (error) {
    console.error("Booking Error:", error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
