require('dotenv').config();
const mongoose = require('mongoose');

const mongoURL = process.env.MONGODB_URL_LOCAL;
console.log('Mongo URI:', mongoURL);

mongoose.connect(mongoURL)

const db = mongoose.connection

db.on('connected', () => {
  console.log('Connected to MongoDB');
});

db.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

db.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

module.exports = db;
