const express = require("express");
const router = express.Router();
const Booking = require("../Models/Booking");

// Create a booking request
router.post("/create", async (req, res) => {
  const { userEmail, serviceType, vehicleType, pickUpLocation, dropOffLocation, pickUpDate, dropDate } = req.body;

  if (!userEmail || !serviceType || !vehicleType || !pickUpLocation || !dropOffLocation || !pickUpDate || !dropDate) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const newBooking = new Booking({
      userEmail,
      serviceType,
      vehicleType,
      pickUpLocation,
      dropOffLocation,
      pickUpDate,
      dropDate,
    });

    await newBooking.save();
    res.status(201).json({ message: "Booking created successfully!", booking: newBooking });
  } catch (error) {
    console.error("Error saving booking:", error);
    res.status(500).json({ message: "Failed to create booking", error });
  }
});

// Fetch bookings by user email
router.get("/:userEmail", async (req, res) => {
  const { userEmail } = req.params;
  
  try {
    const bookings = await Booking.find({ userEmail });
    if (bookings.length === 0) {
      return res.status(404).json({ message: "No bookings found for this user." });
    }
    res.json(bookings);
  } catch (error) {
    console.error("Error fetching bookings for user:", error);
    res.status(500).json({ message: "Failed to fetch bookings", error });
  }
});

module.exports = router;
