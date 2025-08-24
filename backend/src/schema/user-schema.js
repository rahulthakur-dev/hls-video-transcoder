// models/User.js
const { Schema, model } = require('mongoose');

const UserSchema = new Schema(
  {
    sub: { type: String, required: true, unique: true },    // Cognito user id (stable)
    email: { type: String, index: true },
    email_verified: { type: Boolean, default: false },
    phone_number: String,
    name: String,
    picture: String,

    // app-specific fields
    role: { type: String, default: 'user' },
    createdAt: { type: Date, default: Date.now },
    lastLoginAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

module.exports = model('User', UserSchema);