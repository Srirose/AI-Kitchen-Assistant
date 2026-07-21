const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/analyze-meal', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        const { selectedMeal, ingredients, servings, contextAnswers } = req.body;
        const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });

        const prompt = `You are a very friendly, fun, and expert AI Chef. Generate 3 healthy, tasty recipes for ${user.username}.
        Goal: ${user.fitnessGoal}, Diet: ${user.dietPreference}.
        Meal Type: ${selectedMeal}. Servings: ${servings}.
        Available Ingredients: ${(ingredients || []).join(', ')}.
        User's mood/status today: ${JSON.stringify(contextAnswers || [])}.
        
        STRICT RULES:
        1. Output ONLY valid JSON.
        2. Use SIMPLE, fun, and easy-to-understand everyday English. Avoid heavy medical or scientific jargon.
        3. In the "skipAnalysis" field, give a short, friendly tip about how their current mood/status (from the context answers) affects their body, and why you chose these recipes for them.
        4. Provide a sustainabilityScore (1-100) based on how eco-friendly the ingredients are.
        Structure: {"skipAnalysis": "string", "recipes": [{"title": "string", "prepTime": "string", "cookTime": "string", "totalTime": "string", "sustainabilityScore": number, "macros": {"calories": number, "protein": "string", "carbs": "string", "fats": "string"}, "ingredientList": [{"name": "string", "qty": "string"}], "steps": ["string"]}]}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text().replace(/```json/g, "").replace(/```/g, "").trim();

        res.json(JSON.parse(text));
    } catch (err) {
        res.status(500).json({ error: "AI is taking a quick break. Please try again in a moment!" });
    }
});

router.post('/chat', async (req, res) => {
    try {
        const { message, userData } = req.body;
        if (!message) { return res.status(400).json({ error: "Please say something!" }); }
        const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });

        const prompt = `
            Context: You are a super friendly, encouraging, and smart AI Fitness Coach.
            User Profile: Name: ${userData.username}, Goal: ${userData.fitnessGoal}, Age: ${userData.age}, Weight: ${userData.weight}kg.
            Conditions: ${(userData.healthConditions || []).join(', ')}.
            
            STRICT RULES:
            1. Match the User's Language: If they speak Hinglish, reply in fun and polite Hinglish. If English, use simple, friendly everyday English.
            2. Be concise, to the point, and very helpful. Don't give boring lectures.
            3. Always remember their profile details so you don't ask them things you already know.
            4. If they say a simple greeting like "hi" or "hello", just say "Hello ${userData.username}! How can I help you reach your ${userData.fitnessGoal} goal today?"
            
            User Message: "${message}"
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let responseText = response.text().replace(/<thinking>[\s\S]*?<\/thinking>/gi, "").replace(/```[\s\S]*?```/g, "").trim();

        if (!responseText) { throw new Error("Empty response"); }
        res.json({ text: responseText });
    } catch (err) {
        res.status(500).json({ text: "Oops! My brain is updating right now. Ask me again in a few seconds!" });
    }
});

router.get('/fitness-quote', async (req, res) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });
        const result = await model.generateContent("Generate one short, fun, and highly motivating fitness quote in English.");
        res.json({ quote: result.response.text().trim() });
    } catch (err) {
        res.json({ quote: "Every workout counts, even the bad ones. Keep going!" });
    }
});

module.exports = router;