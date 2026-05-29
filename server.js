const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("Connected to MongoDB"))
.catch(err => console.log(err));

// Admin pages for inputting data
app.use("/admin", express.static(path.join(__dirname, "webpage-admin")));

// Public pages dashboard for public use (no inputs)
app.use("/", express.static(path.join(__dirname, "webpage-public")));

/* routes/api */
const studentRoutes = require("./routes/students.routes");
const programRoutes = require("./routes/programs.routes");
const subjectRoutes = require("./routes/subjects.routes");
const enrollmentRoutes = require("./routes/enrollments.routes");

app.use("/students", studentRoutes);
app.use("/programs", programRoutes);
app.use("/subjects", subjectRoutes);
app.use("/enrollments", enrollmentRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});