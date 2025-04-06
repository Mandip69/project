const mongoose = require('mongoose');

const BookingRequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  serviceType: { type: String, enum: ['rent-car', 'hire-driver', 'self-drive'], required: true },
  vehicleType: { type: String, enum: ['Car', 'Bus', 'Bike', 'SUV', 'Van'], required: true },
  pickUpLocation: { type: String, required: true },
  dropOffLocation: { type: String, required: true },
  pickUpDate: { type: Date, required: true },
  dropDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('BookingRequest', BookingRequestSchema);
