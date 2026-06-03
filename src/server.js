const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
console.log('URI being used:', MONGODB_URI);

const startServer = async () => {
  try {
    if (MONGODB_URI) {
      await mongoose.connect(MONGODB_URI);
      console.log('✅  MongoDB connected');
    } else {
      console.log('⚠️  MONGODB_URI not set — running without database');
    }
    app.listen(PORT, () => {
      console.log(`✅  Server running on port ${PORT}`);
      console.log(`🌐  Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌  Failed to start:', error.message);
    process.exit(1);
  }
};

startServer();
