const mongoose = require("mongoose");

const ProgramSchema = new mongoose.Schema({
    programName: {
        type: String,
        required: true,
        unique: true
    }
});

ProgramSchema.add({
    programCode: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    }
});

const Program = mongoose.model("Program", ProgramSchema);

module.exports = Program;