const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

router.post('/signup', async (req, res) => {
    try {
        const { username, email, password, fullName, phone, location, age, height, weight, sex, fitnessGoal, activityLevel, dietPreference, healthConditions, allergies, bmi, bmr, tdee } = req.body;
        if (!username || !email || !password) return res.status(400).json({ error: "Core credentials missing." });

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ error: "Email already registered." });
        user = await User.findOne({ username });
        if (user) return res.status(400).json({ error: "Username taken." });

        user = new User({ username, email, password, fullName, phone, location, age, height, weight, sex, fitnessGoal, activityLevel, dietPreference, healthConditions, allergies, bmi, bmr, tdee, weightHistory: [{ date: new Date().toISOString().split('T')[0], weight }] });
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        await user.save();
        console.log('✅ User created:', user.email, 'ID:', user._id);

        const payload = { id: user.id };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
            if (err) throw err;
            res.json({ token, message: "Registration successful." });
        });
    } catch (err) { res.status(500).json({ error: "Internal server fault." }); }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ error: "Invalid authentication parameters." });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid authentication parameters." });

        const payload = { id: user.id };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
            if (err) throw err;
            res.json({ token, message: "Authentication validated." });
        });
    } catch (err) { res.status(500).json({ error: "Internal server fault." }); }
});

router.get('/me', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        if (!token) return res.status(401).json({ error: "Unauthorized access." });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        if (!user) return res.status(404).json({ error: "User entity missing." });
        res.json(user);
    } catch (err) { res.status(500).send('Internal validation error.'); }
});

router.put('/profile', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const updates = req.body;
        if (updates.newPassword) {
            const user = await User.findById(decoded.id);
            const isMatch = await bcrypt.compare(updates.currentPassword, user.password);
            if (!isMatch) return res.status(400).json({ error: "Current password mismatch." });
            const salt = await bcrypt.genSalt(10);
            updates.password = await bcrypt.hash(updates.newPassword, salt);
            delete updates.currentPassword;
            delete updates.newPassword;
        }
        await User.findByIdAndUpdate(decoded.id, { $set: updates }, { new: true });
        res.json({ message: "Profile synchronized." });
    } catch (err) { res.status(500).json({ error: "Update logic failed." }); }
});

module.exports = router;