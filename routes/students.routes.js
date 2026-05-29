const express = require("express");
const router = express.Router();
const Student = require("../database/Students");
const Enrollment = require("../database/Enrollments");
const AccessLog = require("../database/AccessLogs");

// READ ALL students
router.get("/", async (req, res) => {
    const students = await Student.find();
    res.json(students);
});

// READ student by studentId with their enrollments
router.get("/:studentId", async (req, res) => {
    const { studentId } = req.params;
    try {
        const student = await Student.findOne({ studentId });

        if (!student) {
            // Log lookup miss
            try { await AccessLog.create({ studentId, found: false, note: 'Lookup miss' }); } catch (e) { /* ignore */ }
            return res.status(404).json({ message: 'This student does not exist in our records.' });
        }

        // Log successful lookup
        try { await AccessLog.create({ studentId, found: true, note: 'Lookup success' }); } catch (e) { /* ignore */ }

        const enrollments = await Enrollment.find({ studentId });
        res.json({ student, enrollments });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PATCH update student's subjects list
router.patch('/:studentId/subjects', async (req, res) => {
    const { studentId } = req.params;
    const { subjects } = req.body;
    try {
        if (!Array.isArray(subjects)) return res.status(400).json({ message: 'subjects must be an array' });
        const normalized = subjects.map(s => typeof s === 'string' ? s.trim().toUpperCase() : s);
        const before = await Student.findOne({ studentId });
        if (!before) return res.status(404).json({ message: 'Student not found' });
        const prevSubjects = (before.subjects || []).map(s => typeof s === 'string' ? s.trim().toUpperCase() : s);
        const removed = prevSubjects.filter(s => !normalized.includes(s));

        const student = await Student.findOneAndUpdate({ studentId }, { $set: { subjects: normalized } }, { new: true });
        if (!student) return res.status(404).json({ message: 'Student not found' });

        // If subjects were removed, delete related enrollments
        if (removed && removed.length) {
            try { await Enrollment.deleteMany({ studentId, subjectCode: { $in: removed } }); } catch (e) { /* ignore */ }
        }

        res.json({ student });
    } catch (err) {
        console.error('Error updating student subjects', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

// DELETE student and their enrollments
router.delete('/:studentId', async (req, res) => {
    const { studentId } = req.params;
    try {
        const student = await Student.findOneAndDelete({ studentId });
        if (!student) return res.status(404).json({ message: 'Student not found' });
        try { await Enrollment.deleteMany({ studentId }); } catch (e) { /* ignore */ }
        try { await AccessLog.create({ studentId, found: false, note: 'Deleted student' }); } catch (e) { /* ignore */ }
        res.json({ message: 'Student and related enrollments deleted' });
    } catch (err) {
        console.error('Error deleting student', err);
        res.status(500).json({ message: 'Server error' });
    }
});