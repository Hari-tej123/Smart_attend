const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcrypt");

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
    console.log("MySQL connected (register server)");
});

app.post("/register", async (req, res) => {

    const { email, username, password } = req.body;

    if (!email || !username || !password) {
        return res.status(400).json({ message: "Missing data" });
    }

    const studentPattern = /^[0-9]{6}@student\.nitandhra\.ac\.in$/;
    const facultyPattern = /^[a-zA-Z.]+@faculty\.nitandhra\.ac\.in$/;

    if (!studentPattern.test(email) && !facultyPattern.test(email)) {
        return res.json({message:"Only institute students or faculty allowed"});
    }
    if (studentPattern.test(email)) {
        db.query("SELECT * FROM student WHERE email_id = ?",[email],
            (err,result)=>{
                if (err) 
                    return res.json({message: "DB error"});
                if (result.length===0)
                    return res.json({message: "Student not found in records"});
                registerUser();
            }
        );
    }
    else {
        db.query("SELECT * FROM faculty WHERE email_id = ?",[email],
            (err,result)=>{
                if (err)
                     return res.json({message:"DB error"});
                if (result.length===0)
                    return res.json({message:"Faculty not found in records"});
                registerUser();
            }
        );
    }

async function registerUser(){
    db.query("SELECT * FROM web_registered WHERE email = ?", [email],
            async (err,regResult)=>{
                if (err) 
                    return res.json({message:"DB error"});
                if (regResult.length>0)
                    return res.json({message:"Already registered"});
                try {
                    const saltRounds=10;
                    const hashedPassword=await bcrypt.hash(password,saltRounds);
                    db.query(
                        "INSERT INTO web_registered (username,password,email) VALUES (?, ?, ?)",
                        [username, hashedPassword, email],
                        (err) => {
                            if (err)
                                return res.json({ message: "Insert failed" });
                            res.json({ message: "Registration successful" });
                        }
                    );
                } catch (error) {
                    console.log("Hashing error:", error);
                    res.json({ message: "Server hashing error" });
                }
            }
        );
    }
});

app.listen(5001,()=>{
    console.log("Register server running on port 5001");
})