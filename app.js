const { MongoClient } = require("mongodb");

const url = "mongodb://127.0.0.1:27017";
const client = new MongoClient(url);

const dbName = "student_management_system";

async function main() {
    await client.connect();

    console.log("Connected to MongoDB");

    const db = client.db(dbName);

    const students = db.collection("students");

    const result = await students.insertOne({
        studentId: "2026-001",
        firstName: "James",
        lastName: "Santos",
        age: 19,
        program: "BSIT",
        enrollmentStatus: "Enrolled"
    });

    console.log("Student added:", result);

    client.close();
}

main(); 