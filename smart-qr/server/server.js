const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const cron = require('node-cron');
const connectDB = require('./config/db');
const apiRoutes = require('./routes/api');
const { Resource } = require('./models');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api', apiRoutes);

// Auto-expire Cron Job (Runs every day at midnight)
cron.schedule('0 0 * * *', async () => {
  console.log('Running auto-expiration cron job...');
  try {
    const result = await Resource.updateMany(
      { expirationDate: { $lt: new Date() }, isDeleted: false },
      { $set: { isDeleted: true } }
    );
    console.log(`Auto-expired ${result.modifiedCount} resources.`);
  } catch (error) {
    console.error('Cron job error:', error);
  }
});

const PORT = process.env.PORT || 5000;

// Connect to DB and Start Server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
