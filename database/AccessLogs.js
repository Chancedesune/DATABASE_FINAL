const mongoose = require('mongoose');

const AccessLogSchema = new mongoose.Schema({
  studentId: { type: String },
  found: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now },
  note: { type: String }
});

module.exports = mongoose.model('AccessLog', AccessLogSchema);