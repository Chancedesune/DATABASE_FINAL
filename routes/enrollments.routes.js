const express = require("express");
const router = express.Router();
const Enrollment = require("../database/Enrollments");
const Student = require("../database/Students");

// CREATE: upsert student info, then create an enrollment record
router.post("/", async (req, res) => {
    const {
        studentId,
        firstName,
        middleName,
        lastName,
        age,
        programCode,
        subjectCode,
        semester,
        schoolYear
    } = req.body;

    if (!studentId || !firstName || !lastName || typeof age === 'undefined') {
        return res.status(400).json({ message: 'studentId, firstName, lastName and age are required' });
    }

    try {
        // Upsert student record
        const student = await Student.findOneAndUpdate(
            { studentId },
            { studentId, firstName, middleName, lastName, age },
            { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
        );

        // Create enrollment record (include student snapshot)
        const enrollment = new Enrollment({ studentId, firstName, middleName, lastName, age, programCode, subjectCode, semester, schoolYear });
        await enrollment.save();

        res.json({ student, enrollment });
    } catch (err) {
        if (err && err.code === 11000) {
            return res.status(409).json({ message: 'Duplicate key error' });
        }

        if (err && err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }

        res.status(500).json({ message: 'Server error' });
    }
});

// READ ALL enrollments
router.get("/", async (req, res) => {
    const enrollments = await Enrollment.find();
    res.json(enrollments);
});

module.exports = router;