const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    fullName: { type: String },
    phone: { type: String },
    location: { type: String },
    age: { type: Number },
    height: { type: Number },
    weight: { type: Number },
    sex: { type: String, enum: ['Male', 'Female'] },
    fitnessGoal: { type: String },
    activityLevel: { type: String },
    dietPreference: { type: String },
    healthConditions: [{ type: String }],
    allergies: [{ type: String }],
    bmi: { type: Number },
    bmr: { type: Number },
    tdee: { type: Number },
    weightHistory: [{
        date: { type: String },
        weight: { type: Number }
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);