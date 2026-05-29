const mongoose = require("mongoose");

const SubjectSchema = new mongoose.Schema({
    programCode: { type: String, required: true, uppercase: true, trim: true },
    subjectCode: { type: String, required: true, trim: true },
    subjectName: { type: String, required: true, trim: true },
    units: {
        type: Number,
        required: true,
        min: 3,
        max: 12,
        validate: {
            validator: Number.isInteger,
            message: 'Units must be an integer'
        }
    }
});

// Ensure subject codes are unique per program
SubjectSchema.index({ programCode: 1, subjectCode: 1 }, { unique: true });

module.exports = mongoose.model("Subject", SubjectSchema);