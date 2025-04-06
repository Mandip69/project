require('dotenv').config(); // Load environment variables from .env file
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');
const MongoDBStore = require('connect-mongodb-session')(session);
const routes = require('./routes/routes'); // Path to routes.js
const app = express();
const PORT = process.env.PORT || 4000;

// MongoDB configuration
const DB_URI = process.env.DB_URI || 'mongodb+srv://soham:soham123@cluster0.qi8pg.mongodb.net/rental?retryWrites=true&w=majority&appName=Cluster0'; // Connect to the "rental" database

// Connect to MongoDB
mongoose
  .connect(DB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('Connected to MongoDB database: rental'))
  .catch((error) => {
    console.error('Error connecting to MongoDB:', error.message);
    process.exit(1); // Exit if the connection fails
  });

// MongoDB session store configuration
const store = new MongoDBStore({
  uri: DB_URI,
  collection: 'sessions', // Collection for session data
});

// Handle errors from session store
store.on('error', (error) => console.error('Session store error:', error));

// Middleware to parse request bodies
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configure sessions once
app.use(
  session({
    secret: process.env.SESSION_SECRET || '5000', // Use a secret from environment variables
    resave: false,
    saveUninitialized: true,
    store: store,
    cookie: {
      secure: false, // Set to `true` when using HTTPS
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24, // Session lifetime (24 hours)
    },
  })
);

// Middleware to handle flash messages (optional)
app.use((req, res, next) => {
  res.locals.message = req.session?.message || null;
  delete req.session?.message;
  next();
});
// Render the login form
app.get('/login', (req, res) => {
  res.render('login');
});

// Use the rentals route
app.use(routes);


// Handle login submission
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Check credentials (you can replace this with proper database checks and password hashing in production)
  if (username === 'nepal123' && password === 'nepal321') {
      req.session.isLoggedIn = true;
      req.session.username = username;
      res.redirect('/index'); // Redirect to the dashboard after successful login
  } else {
      req.session.message = 'Invalid credentials. Please try again.'; // Set error message
      res.redirect('/login'); // Redirect back to login with the error message
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Error destroying session:', err);
      return res.redirect('/'); // Redirect to home if an error occurs
    }
    res.redirect('/login'); // Redirect to login page after logout
  });
});


const rentalRoutes = require("./routes/rental");
app.use("/rental", rentalRoutes);





// Set view engine to EJS
app.set('view engine', 'ejs');

// Correct the routes path import
// Ensure you are using the correct relative path to the routes folder
app.use('', require('./routes/routes'));  // Updated path to './routes/routes'

// Static files (e.g., public folder)
app.use(express.static('public'));

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
