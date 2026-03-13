const express = require('express');
const router = express.Router();
const User = require('../models/User');
const twilio = require('twilio');

// Initialize Twilio using your .env variables
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

router.post('/trigger-sos', async (req, res) => {
  const { latitude, longitude, userId } = req.body;

  try {
    // 1. Fetch user data to get their name and contacts
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // 2. Format the Google Maps URL
    const googleMapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
    const messageBody = `EMERGENCY ALERT from ${user.name}: I am in danger! My location: ${googleMapsUrl}`;

    // 3. Send SMS to all registered contacts
    // Note: Twilio trial accounts only send to verified numbers
    const smsPromises = user.emergencyContacts.map(contact => 
      client.messages.create({
        body: messageBody,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: contact.phone // Ensure these include country code like +91
      })
    );

    // Add this inside your router.post('/trigger-sos', ...) logic:

const newIncident = new Incident({
  userId: userId,
  location: { lat: latitude, lng: longitude },
  status: 'Emergency Triggered'
});

await newIncident.save();

    await Promise.all(smsPromises);
    
    res.status(200).json({ success: true, message: 'Alerts sent to all contacts!' });
  } catch (error) {
    console.error('SOS Trigger Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;