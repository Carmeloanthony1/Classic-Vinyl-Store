const mongoose = require('mongoose');

const member_schema = new mongoose.Schema({
  member_id: { type: String, required: true, unique: true, index: true },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true,
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled', 'pending'],
    default: 'pending',
  },
  updated_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Member', member_schema, 'members');
