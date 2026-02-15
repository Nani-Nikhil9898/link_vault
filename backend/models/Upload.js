const mongoose = require('mongoose');

const uploadSchema = new mongoose.Schema({
  uniqueId: { type: String, required: true, unique: true },
  userId: { type: String, required: false }, // Optional (for guests)
  
  // Type: 'text' or 'file'
  type: { type: String, required: true, enum: ['text', 'file'] },
  
  // Text Content
  text: { type: String },
  
  // File Content
  fileName: { type: String },
  originalName: { type: String },
  mimeType: { type: String },
  fileSize: { type: Number },
  
  // Security & Expiry
  password: { type: String }, // Stores the Hashed Password
  viewCount: { type: Number, default: 0 },
  maxViews: { type: Number, default: null }, // null = unlimited
  expiresAt: { type: Date, required: true },
  
}, { timestamps: true });

module.exports = mongoose.model('Upload', uploadSchema);