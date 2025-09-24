require('dotenv').config(); // Load environment variables
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');
const MongoDBStore = require('connect-mongodb-session')(session);

const routes = require('./routes/routes');   // General routes
const rentalRoutes = require("./routes/rental");

const app = express();
const PORT = process.env.PORT || 4001;

// ------------------ MongoDB connection ------------------
const DB_URI =
  process.env.DB_URI ||
  'mongodb+srv://soham:soham123@cluster0.qi8pg.mongodb.net/rental?retryWrites=true&w=majority&appName=Cluster0';

mongoose
  .connect(DB_URI) // ✅ options not needed anymore
  .then(() => console.log('✅ Connected to MongoDB: rental'))
  .catch((error) => {
    console.error('❌ Error connecting to MongoDB:', error.message);
    process.exit(1);
  });

// ------------------ MongoDB session store ------------------
const store = new MongoDBStore({
  uri: DB_URI,
  collection: 'sessions',
});

store.on('error', (error) => console.error('Session store error:', error));

// ------------------ Middleware ------------------
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Sessions
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'supersecret123', // ✅ safer fallback
    resave: false,
    saveUninitialized: true,
    store: store,
    cookie: {
      secure: false, // change to true when using HTTPS
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24, // 24h
    },
  })
);

// Flash messages
app.use((req, res, next) => {
  res.locals.message = req.session?.message || null;
  delete req.session?.message;
  next();
});

// ------------------ Routes ------------------

// Render login form
app.get('/login', (req, res) => {
  res.render('login');
});

// Handle login
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (username === 'nepal123' && password === 'nepal321') {
    req.session.isLoggedIn = true;
    req.session.username = username;
    return res.redirect('/index'); // dashboard
  } else {
    req.session.message = 'Invalid credentials. Please try again.';
    return res.redirect('/login');
  }
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Error destroying session:', err);
      return res.redirect('/');
    }
    res.redirect('/login');
  });
});

// Custom routes
app.use("/rental", rentalRoutes);
app.use(routes);

// ------------------ Views + Static ------------------
app.set('view engine', 'ejs');
app.use(express.static('public'));

// ------------------ Start Server ------------------
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
