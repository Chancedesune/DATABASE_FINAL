const express = require("express");
const router = express.Router();
const Program = require("../database/Programs");

router.post("/", async (req, res) => {
    try {
        const code = (req.body.programCode || '').trim().toUpperCase();
        const name = (req.body.programName || '').trim();

        // Check for existing program by code or name to provide clearer errors
        const existing = await Program.findOne({ $or: [ { programCode: code }, { programName: name } ] });
        if (existing) {
            return res.status(409).json({ message: existing.programCode === code ? 'Program code already exists' : 'Program name already exists' });
        }

        const program = new Program({ programCode: code, programName: name });
        await program.save();
        res.json(program);
    } catch (err) {
        // Duplicate key (unique) error
        if (err && err.code === 11000) {
            return res.status(409).json({ message: 'Program already exists' });
        }

        // Mongoose validation error
        if (err && err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }

        console.error('Error saving program:', err);
        res.status(500).json({ message: 'Server error while saving program' });
    }
});

router.get("/", async (req, res) => {
    const programs = await Program.find();
    res.json(programs);
});

module.exports = router;