const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('hello');
    await mongoose.connect("mongodb+srv://rahulkumartdev:d7NtCB7g0mbW74jM@cluster0.cwxja5n.mongodb.net/my-database?retryWrites=true&w=majority&appName=Cluster0");
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    process.exit(1);
  }
};

module.exports = connectDB;
