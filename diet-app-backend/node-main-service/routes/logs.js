const express = require('express');
const router = express.Router();
const DailyLog = require('../models/DailyLog');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const getToday = () => new Date().toISOString().split('T')[0];

router.get('/today', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        if (!token) return res.status(401).json({ error: "No token provided." });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        let log = await DailyLog.findOne({ userId: decoded.id, date: getToday() });
        if (!log) {
            log = new DailyLog({
                userId: decoded.id, date: getToday(),
                consumed: { calories: 0, protein: 0, carbs: 0, fats: 0 },
                meals: [], waterLiters: 0
            });
            await log.save();
        }
        res.json(log);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/all', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        if (!token) return res.status(401).json({ error: "No token provided." });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const logs = await DailyLog.find({ userId: decoded.id }).sort({ date: -1 });
        res.json(logs);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/log-meal', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        if (!token) return res.status(401).json({ error: "Authorization denied." });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { title, calories, protein, carbs, fats, sustainabilityScore, ingredients, steps } = req.body;
        const today = getToday();

        let log = await DailyLog.findOne({ userId: decoded.id, date: today });

        if (!log) {
            log = new DailyLog({
                userId: decoded.id, date: today,
                consumed: { calories: 0, protein: 0, carbs: 0, fats: 0 },
                meals: [], waterLiters: 0
            });
        }

        log.meals.push({
            title: title || "AI Meal",
            calories: calories || 0,
            protein: String(protein || 0),
            carbs: String(carbs || 0),
            fats: String(fats || 0),
            sustainabilityScore: sustainabilityScore || 0,
            ingredients: ingredients || [],
            steps: steps || [],
            time: new Date()
        });

        log.consumed.calories += Number(calories) || 0;
        log.consumed.protein += Number(protein) || 0;
        log.consumed.carbs += Number(carbs) || 0;
        log.consumed.fats += Number(fats) || 0;

        await log.save();
        res.json(log);
    } catch (err) { res.status(500).json({ error: "Server error during meal logging." }); }
});

router.delete('/meal/:logId/:mealId', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        if (!token) return res.status(401).json({ error: "Authorization denied." });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        let log = await DailyLog.findOne({ _id: req.params.logId, userId: decoded.id });
        if (!log) return res.status(404).json({ error: "Log record missing." });

        const meal = log.meals.id(req.params.mealId);
        if (!meal) return res.status(404).json({ error: "Meal entity missing." });

        log.consumed.calories = Math.max(0, log.consumed.calories - meal.calories);
        log.consumed.protein = Math.max(0, log.consumed.protein - Number(meal.protein));
        log.consumed.carbs = Math.max(0, log.consumed.carbs - Number(meal.carbs));
        log.consumed.fats = Math.max(0, log.consumed.fats - Number(meal.fats));

        log.meals.pull(req.params.mealId);
        await log.save();
        res.json({ message: "Meal securely removed." });
    } catch (err) { res.status(500).json({ error: "Data deletion fault." }); }
});

router.post('/water', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        if (!token) return res.status(401).json({ error: "No token provided." });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { action } = req.body;

        let log = await DailyLog.findOne({ userId: decoded.id, date: getToday() });
        if (!log) {
            log = new DailyLog({ userId: decoded.id, date: getToday(), waterLiters: action === 'add' ? 1 : 0 });
            await log.save();
        } else {
            const val = action === 'add' ? 1 : -1;
            const newWater = Math.max(0, log.waterLiters + val);
            log = await DailyLog.findOneAndUpdate({ userId: decoded.id, date: getToday() }, { waterLiters: newWater }, { new: true });
        }
        res.json(log);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/weight', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        if (!token) return res.status(401).json({ error: "No token provided." });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { weight } = req.body;
        const user = await User.findById(decoded.id);
        if (!user) return res.status(404).json({ error: "User not found." });

        user.weight = weight;
        user.weightHistory.push({ date: getToday(), weight });
        await user.save();
        res.json(user);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/reset', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        if (!token) return res.status(401).json({ error: "No token provided." });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        await DailyLog.findOneAndDelete({ userId: decoded.id, date: getToday() });
        const newLog = new DailyLog({
            userId: decoded.id, date: getToday(),
            consumed: { calories: 0, protein: 0, carbs: 0, fats: 0 },
            meals: [], waterLiters: 0
        });
        await newLog.save();
        res.json(newLog);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;