const express=require("express");
const mysql=require("mysql2");
const cors=require("cors");

const app=express();
app.use(express.json());
app.use(cors({
    origin: "http://127.0.0.1:5500"
}));

const db=mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"Haritej@123",
    database:"college"
});

db.connect((err) => {
    if (err) {
        console.log("DB Error:", err);
        return;
    }
    console.log("MySQL connected");
});

app.post('/api/courses', (request, response) => {

    console.log("Received Body:", request.body);

    const rollno = parseInt(request.body.rollno);
    const sem = parseInt(request.body.sem);

    if (!rollno || !sem) {
        return response.json([]);
    }

    const getStudentSql = "SELECT student_id FROM student WHERE roll_no = ?";

    db.query(getStudentSql, [rollno], (err, studentResult) => {

        if (err || studentResult.length === 0) {
            console.log("Student not found");
            return response.json([]);
        }

        const student_id = studentResult[0].student_id;

        const sql = `
            SELECT c.course_id, c.course_name 
            FROM reg_sem r
            JOIN course c ON r.course_id = c.course_id
            WHERE r.student_id = ? AND r.semester = ?
        `;

        db.query(sql, [student_id, sem], (err, result) => {
            if (err) {
                console.log("DB Error:", err);
                return response.json([]);
            }

            response.json(result);
        });

    });
});



app.listen(3000,()=>{
    console.log("server running on port 3000");
})