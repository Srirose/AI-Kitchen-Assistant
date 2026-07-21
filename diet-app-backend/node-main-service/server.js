const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-auth-token']
}));
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ System Database Linked'))
    .catch(err => console.error('❌ Database Initialization Failed:', err));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/logs', require('./routes/logs'));
app.use('/api/ai', require('./routes/ai'));

app.get('/', (req, res) => res.json({ message: "Engine optimal." }));

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Production Core bound to port ${PORT}`);
});