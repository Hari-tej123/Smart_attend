const mysql = require("mysql2");
const fs = require("fs");
const db = mysql.createConnection({ host: "localhost", user: "root", password: "Haritej@123", database: "college", multipleStatements: true });

const query = `
SELECT * FROM attendance WHERE student_id = 924001;
SELECT * FROM student WHERE student_id = 924001;
`;

db.query(query, (err, results) => {
    fs.writeFileSync("checking_count.txt", JSON.stringify(results, null, 2));
    db.end();
});
