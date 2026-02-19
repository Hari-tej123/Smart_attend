const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();   
app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Haritej@123",
    database: "college"
});
db.connect(err => {
    if (err) {
        console.log("DB error:", err);
        return;
    }
    console.log("MySQL connected (login server)");
});

app.post("/login", (req, res) => {

    const { username, password } = req.body;

    db.query(
        "SELECT * FROM web_registered WHERE username=? AND password=?",
        [username, password],
        (err, result) => {

            if (err || result.length === 0) {
                return res.json({ success: false });
            }

            const user = result[0];
            const email = user.email;

            let role = "";

            if (email.endsWith("@student.nitandhra.ac.in")) {
                role = "student";
            } else if (email.endsWith("@faculty.nitandhra.ac.in")) {
                role = "faculty";
            } else {
                return res.json({ success: false });
            }

            res.json({
                success: true,
                user_id: user.username,
                email: email,
                role: role
            });
        }
    );
});

app.listen(5000, () => {
    console.log("Login server running on port 5000");
});