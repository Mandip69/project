const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const UserModel = require('../Models/User');
const DriverModel = require('../Models/Driver');
const OTPModel = require('../Models/OTPModel'); // New OTP model

// Nodemailer Transporter Configuration
const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
        user: process.env.EMAIL, // Your email
        pass: process.env.EMAIL_PASSWORD, // Your email password
    },
});

// Step 1: Signup - Send OTP for email verification
const signup = async (req, res) => {
    try {
        const { email, name, password, phone } = req.body;

        // Validate required fields
        if (!email || !name || !password || !phone) {
            return res.status(400).json({ message: 'Please provide all fields (email, name, password, phone).', success: false });
        }

        // Check if user already exists
        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: 'User already exists. Please log in.', success: false });
        }

        // Generate a 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000);

        // Save OTP to the database
        await OTPModel.create({
            email,
            otp,
            expiresAt: Date.now() + 15 * 60 * 1000, // OTP expires in 15 minutes
        });

        // Send OTP email
        await transporter.sendMail({
            from: process.env.EMAIL,
            to: email,
            subject: 'Email Verification OTP',
            text: `Your OTP for email verification is: ${otp}`,
        });

        return res.status(200).json({ message: 'OTP sent to your email. Please verify.', success: true });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Internal server error.', success: false });
    }
};


// Step 2: Verify OTP and complete registration
const verifyAndRegister = async (req, res) => {
    try {
        const { name, email, password, phone, otp } = req.body;

        // Check the OTP
        const otpRecord = await OTPModel.findOne({ email, otp });
        if (!otpRecord) {
            return res.status(400).json({ message: 'Invalid or expired OTP.', success: false });
        }

        // Check if OTP is expired
        if (otpRecord.expiresAt < Date.now()) {
            return res.status(400).json({ message: 'OTP has expired.', success: false });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save user in the database
        const newUser = new UserModel({ name, email, password: hashedPassword, phone });
        await newUser.save();

        // Delete the OTP record
        await OTPModel.deleteOne({ email, otp });

        // Generate JWT token
        const jwtToken = jwt.sign(
            { email: newUser.email, _id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.status(201).json({
            message: 'User registered successfully!',
            success: true,
            token: jwtToken, // Include token for immediate login
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Internal server error.', success: false });
    }
};

// Login Method (Unchanged)
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await UserModel.findOne({ email });
        const errorMsg = 'Auth failed: email or password is wrong';

        if (!user) {
            return res.status(403).json({ message: errorMsg, success: false });
        }

        const isPassEqual = await bcrypt.compare(password, user.password);
        if (!isPassEqual) {
            return res.status(403).json({ message: errorMsg, success: false });
        }

        const jwtToken = jwt.sign(
            { email: user.email, _id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(200).json({
            message: 'Login Success',
            success: true,
            jwtToken,
            email: user.email,
            name: user.name,
            phone: user.phone,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error', success: false });
    }
};

// Driver Method (Unchanged)
const driver = async (req, res) => {
    try {
        const { name, email, phone, license } = req.body;

        // Create new driver entry
        const driverModel = new DriverModel({ name, email, phone, license });
        await driverModel.save();

        res.status(201).json({
            message: 'Driver added successfully',
            success: true,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Internal server error',
            success: false,
        });
    }
};

// Export all methods
module.exports = {
    signup,
    verifyAndRegister,
    login,
    driver,
};
