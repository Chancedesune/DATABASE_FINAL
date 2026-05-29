const express = require("express");
const router = express.Router();
const Subject = require("../database/Subjects");
const Student = require("../database/Students");
const Enrollment = require("../database/Enrollments");

router.post("/", async (req, res) => {
    try {
        const programCode = (req.body.programCode || '').trim().toUpperCase();
        const subjectCode = (req.body.subjectCode || '').trim().toUpperCase();
        const subjectName = (req.body.subjectName || '').trim();
        const units = req.body.units;

        // Ensure subjectCode prefix matches program code suffix (e.g., BSIT -> IT-)
        const programSuffix = programCode.slice(-2).toUpperCase();
        if (!subjectCode.startsWith(programSuffix + '-')) {
            return res.status(400).json({ message: `subjectCode must start with '${programSuffix}-'` });
        }

        if (!programCode) return res.status(400).json({ message: 'programCode is required' });
        if (!subjectCode) return res.status(400).json({ message: 'subjectCode is required' });
        if (!subjectName) return res.status(400).json({ message: 'subjectName is required' });
        if (units === undefined || units === null) return res.status(400).json({ message: 'units is required' });

        const unitsNum = Number(units);
        if (!Number.isInteger(unitsNum)) return res.status(400).json({ message: 'units must be an integer' });
        if (unitsNum < 3 || unitsNum > 12) return res.status(400).json({ message: 'units must be between 3 and 12' });

        // Check uniqueness within the same program
        const existing = await Subject.findOne({ programCode: programCode, subjectCode: subjectCode });
        if (existing) return res.status(409).json({ message: 'Subject code already exists for this program' });

        const subject = new Subject({ programCode: programCode, subjectCode: subjectCode, subjectName: subjectName, units: unitsNum });
        await subject.save();
        res.json(subject);
    } catch (err) {
        if (err && err.code === 11000) return res.status(409).json({ message: 'Duplicate subject for program' });
        if (err && err.name === 'ValidationError') return res.status(400).json({ message: err.message });
        console.error('Error saving subject:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET subject by subjectCode
router.get('/:subjectCode', async (req, res) => {
    try {
        const code = (req.params.subjectCode || '').toString().trim().toUpperCase();
        if(!code) return res.status(400).json({ message: 'subjectCode is required' });
        const subject = await Subject.findOne({ subjectCode: code });
        if(!subject) return res.status(404).json({ message: 'Subject not found' });
        res.json(subject);
    } catch (err) {
        console.error('Error fetching subject', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET all subjects
router.get("/", async (req, res) => {
    const subjects = await Subject.find();
    res.json(subjects);
});

// DELETE a subject by code and remove references from students and enrollments
router.delete('/:subjectCode', async (req, res) => {
    try {
        const code = (req.params.subjectCode || '').toString().trim().toUpperCase();
        if(!code) return res.status(400).json({ message: 'subjectCode is required' });
        const subj = await Subject.findOneAndDelete({ subjectCode: code });
        if(!subj) return res.status(404).json({ message: 'Subject not found' });

        // remove subject from students' subjects arrays
        try { await Student.updateMany({ subjects: code }, { $pull: { subjects: code } }); } catch (e) { /* ignore */ }

        // delete related enrollments
        try { await Enrollment.deleteMany({ subjectCode: code }); } catch (e) { /* ignore */ }

        res.json({ message: 'Subject deleted and removed from students/enrollments' });
    } catch (err) {
        console.error('Error deleting subject', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;