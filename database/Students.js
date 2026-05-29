const mongoose = require("mongoose");

const StudentSchema = new mongoose.Schema({

    studentId: {
        type: String,
        required: true,
        unique: true
    },

    firstName: {
        type: String,
        required: true
    },

    middleName: {
        type: String
    },

    lastName: {
        type: String,
        required: true
    },

    age: {
        type: Number,
        required: true
    }

    ,
    subjects: [{ type: String, trim: true, uppercase: true }]

});

module.exports = mongoose.model("Student", StudentSchema);