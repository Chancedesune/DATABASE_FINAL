const mongoose = require("mongoose");

const EnrollmentSchema = new mongoose.Schema({
    studentId: { type: String, required: true },
    firstName: { type: String },
    middleName: { type: String },
    lastName: { type: String },
    age: { type: Number },

    programCode: String,
    subjectCode: String,
    semester: String,
    schoolYear: String,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Enrollment", EnrollmentSchema);