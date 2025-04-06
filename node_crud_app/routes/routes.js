const express = require("express");
const router = express.Router();
const Vehicle = require('../models/Vehicle'); // Import the Vehicle model
const User = require('../models/User'); // Import the User model
const Booking = require('../models/booking'); // Corrected path to the Booking model
const multer = require('multer');
const path = require('path');
const Rental = require("../models/Rental"); // Import Rental model


router.get('/', (req, res) => {
  res.redirect('/login'); // Redirects root URL to /index
});


// Middleware to check authentication
const isAuthenticated = (req, res, next) => {
  if (req.session.isLoggedIn) {
    return next();
  }
  res.redirect('/login');
};

router.get('/index', isAuthenticated, async (req, res) => {
  try {
    const vehicles = await Vehicle.find();
    res.render('index', { title: "Admin Dashboard", vehicles });
  } catch (err) {
    console.error('Error fetching vehicles:', err);
    res.status(500).send('Error loading dashboard');
  }
});

router.get('/details', isAuthenticated, (req, res) => {
  res.render('details', { title: "Add Vehicle Details" });
});

router.get('/add', isAuthenticated, async (req, res) => {
  try {
    const users = await User.find({}, { name: 1, email: 1, phone: 1, password: 1 });
    res.render('add_users', { title: 'Add Users', users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).send('Error fetching users');
  }
});

router.get('/bookings', isAuthenticated, async (req, res) => {
  try {
    const bookings = await Booking.find();
    res.render('bookings', { bookings });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.status(500).send("Error fetching bookings");
  }
});

router.get('/rentals', isAuthenticated, async (req, res) => {
  try {
    const rentals = await Rental.find();
    res.render('rentals', { rentals });
  } catch (error) {
    console.error("Error fetching rentals:", error);
    res.status(500).send("Error fetching rentals");
  }
});



// Multer Configuration 
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads'); // Save uploaded files to the 'uploads' folder
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + "_" + Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
}).single('image'); // Handle single image uploads

// POST: Add Vehicle (details.ejs)
router.post('/details', upload, async (req, res) => {
  try {
    const vehicle = new Vehicle({
      name: req.body.name,
      car: req.body.car,
      rent: req.body.rent,
      capacity: req.body.capacity,
      variant: req.body.variant,
      status: req.body.status,
      option: req.body.option,
      image: req.file ? req.file.filename : null,
    });

    await vehicle.save();
    res.redirect('/index');
  } catch (err) {
    console.error('Error saving vehicle:', err);
    res.status(500).send('Error saving vehicle details');
  }
});

// GET: Admin Dashboard (index.ejs)
router.get('/index', async (req, res) => {
  try {
    const vehicles = await Vehicle.find();
    res.render('index', {
      title: "Admin Dashboard",
      vehicles: vehicles,
    });
  } catch (err) {
    console.error('Error fetching vehicles:', err);
    res.status(500).send('Error loading dashboard');
  }
});

// Render the Add Vehicle Form (details.ejs)
router.get('/details', (req, res) => {
  res.render('details', { title: "Add Vehicle Details" });
});

// DELETE: Delete Vehicle Route
router.get('/delete/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
    if (!vehicle) {
      return res.status(404).send('Vehicle not found');
    }
    res.redirect('/index');
  } catch (error) {
    console.error('Error deleting vehicle:', error);
    res.status(500).send('Server error');
  }
});

// GET: Edit Vehicle Form (edit_vehicle.ejs)
router.get('/edit/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).send('Vehicle not found');
    }
    res.render('edit_vehicle', { 
      title: "Edit Vehicle",
      vehicle: vehicle,
    });
  } catch (error) {
    console.error('Error fetching vehicle for edit:', error);
    res.status(500).send('Server error');
  }
});

// POST: Update Vehicle Route
router.post('/edit/:id', upload, async (req, res) => {
  try {
    const updatedData = {
      name: req.body.name,
      car: req.body.car,
      rent: req.body.rent,
      capacity: req.body.capacity,
      variant: req.body.variant,
      status: req.body.status,
      option: req.body.option,
    };

    if (req.file) {
      updatedData.image = req.file.filename;
    }

    const updatedVehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      updatedData,
      { new: true }
    );

    if (!updatedVehicle) {
      return res.status(404).send('Vehicle not found');
    }
    res.redirect('/index');
  } catch (error) {
    console.error('Error updating vehicle:', error);
    res.status(500).send('Server error');
  }
});

// GET: Add Users Page (add_users.ejs)
router.get('/add', async (req, res) => {
  try {
    const users = await User.find({}, { name: 1, email: 1, phone: 1, password: 1 });
    res.render('add_users', { title: 'Add Users', users }); 
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).send('Error fetching users');
  }
});

// GET: Search Route
router.get('/search', async (req, res) => {
  const query = req.query.query;
  try {
    const vehicleResults = await Vehicle.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { car: { $regex: query, $options: 'i' } },
        { variant: { $regex: query, $options: 'i' } },
      ],
    });

    const userResults = await User.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
      ],
    });

    res.render('search_results', {
      title: 'Search Results',
      vehicles: vehicleResults,
      users: userResults,
      query: query,
    });
  } catch (error) {
    console.error('Error during search:', error.message);
    res.status(500).send('An error occurred during the search');
  }
});

// Route to fetch and display bookings (No authMiddleware)
router.get('/bookings', async (req, res) => {
  try {
    // Fetch all bookings from the database
    const bookings = await Booking.find();

    res.render('bookings', { bookings });  // Pass the bookings data to the bookings view
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.status(500).send("Error fetching bookings");
  }
});
// Route to fetch and display rentals and their details
router.get('/rentals', async (req, res) => {
  try {
    // Fetch all rentals from the rentals collection
    const rentals = await Rental.find();

    // Render the rentals view and pass the rentals data
    res.render('rentals', { rentals });
  } catch (error) {
    console.error("Error fetching rentals:", error);
    res.status(500).send("Error fetching rentals");
  }
});


// Fetch Booking History for a User
router.get('/booking-history/:email', async (req, res) => {
  try {
    const email = req.params.email;
    const bookings = await Booking.find({ userEmail: email }).sort({ startDateTime: -1 });

    res.render('booking_history', { 
      title: "Booking History", 
      email, 
      bookings, 
      message: bookings.length ? null : "No bookings found."
    });
  } catch (error) {
    console.error('Error fetching booking history:', error);
    res.status(500).send('Error retrieving booking history');
  }
});





module.exports = router;
