const mongoose = require('mongoose');

const DailyLogSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    date: { type: String, required: true },
    consumed: {
        calories: { type: Number, default: 0 },
        protein: { type: Number, default: 0 },
        carbs: { type: Number, default: 0 },
        fats: { type: Number, default: 0 }
    },
    waterLiters: { type: Number, default: 0 },
    meals: [{
        title: String,
        calories: Number,
        protein: String,
        carbs: String,
        fats: String,
        sustainabilityScore: Number,
        ingredients: [{ name: String, qty: String }],
        steps: [String],
        time: { type: Date, default: Date.now }
    }]
});

module.exports = mongoose.model('DailyLog', DailyLogSchema);