const express = require("express");
const router = express.Router();
const Rental = require("../models/Rental");
const nodemailer = require("nodemailer");

// Handle Accept/Reject Actions
router.post("/action", async (req, res) => {
  const { rentalId, action, userEmail } = req.body;

  if (!rentalId || !action || !userEmail) {
    return res.status(400).json({ success: false, message: "Missing data" });
  }

  try {
    // Update rental status in MongoDB
    const updatedRental = await Rental.findByIdAndUpdate(rentalId, { status: action }, { new: true });

    if (!updatedRental) {
      return res.status(404).json({ success: false, message: "Rental not found" });
    }

    // Configure nodemailer for email notifications
    let transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: "kukkishrestha23@gmail.com", pass: "vvok rszh hgxv jhls" }
    });

    let mailOptions = {
      from: "kukkishrestha23@gmail.com",
      to: userEmail,
      subject: `Rental Request ${action}`,
      text: action === "accepted" 
        ? "Your rental request has been accepted. For further information, Please call at our customer support number 9845199833"
        : "Your rental request has been rejected due to unmatched provisions. For further information regarding cancellation, Please call at our customer support number 9845199833"
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("Email error:", error);
      } else {
        console.log("Email sent:", info.response);
      }
    });

    res.json({ success: true, status: action });
  } catch (error) {
    console.error("Error updating rental status:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
