const mongoose = require('mongoose');

const rentalSchema = new mongoose.Schema({
  service: String,
  pickUpLocation: String,
  dropOffLocation: String,
  pickUpDate: Date,
  dropDate: Date,
  userName: String,  // Store user name
  userEmail: String, // Store user email
  estimatedPrice: String
});

const Rental = mongoose.model('Rental', rentalSchema);
module.exports = Rental;
