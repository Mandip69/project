const mongoose = require('mongoose');

const RentalSchema = new mongoose.Schema({
  userEmail: String,
  status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },

  service: String,
  pickUpLocation: String,
  dropOffLocation: String,
  pickUpDate: Date,
  dropDate: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

// Export the model linked to the "rentals" collection
const Rental = mongoose.model('Rental', RentalSchema, 'rentals');

module.exports = Rental;


