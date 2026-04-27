function loadStudents() {

    const course_id = parseInt(localStorage.getItem("course_id"));

    fetch("http://localhost:4001/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course_id })
    })
    .then(res => res.json())
    .then(data => {

        console.log("Students:", data);

        let output = "";

        if (data.length === 0) {
            output = "<tr><td colspan='3'>No students found</td></tr>";
        } else {
            data.forEach((s, index) => {
                output += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${s.name}</td>
                    <td><input type="checkbox" value="${s.student_id}"></td>
                </tr>`;
            });
        }
        document.getElementById("studentTable").innerHTML=output;
    });
}
function saveAttendance() {

    const course_id = parseInt(localStorage.getItem("course_id"));

    let absentStudents = [];

    document.querySelectorAll("input[type='checkbox']").forEach(cb => {
        if (cb.checked) 
            absentStudents.push(parseInt(cb.value));
    });

    fetch("http://localhost:4001/api/save-attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course_id, absentStudents })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
    });
}
function getAttendancePercentage() {

    const course_id = parseInt(localStorage.getItem("course_id"));
    const date = document.getElementById("tillDate").value;

    console.log("course_id:", course_id);
    console.log("date:", date);

    if (!course_id) {
        alert("Course not selected");
        return;
    }

    if (!date) {
        alert("Select date");
        return;
    }

    fetch("http://localhost:4001/api/attendance-percentage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course_id, date })
    })
    .then(res => {
        if (!res.ok) throw new Error("Server error");
        return res.json();
    })
    .then(data => {

        console.log("Report:", data);

        let output = "";

        if (data.length === 0) {
            output = "<tr><td colspan='5'>No data found</td></tr>";
        } else {
            data.forEach((s, index) => {
                output += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${s.name}</td>
                    <td>${s.total_classes}</td>
                    <td>${s.present_count}</td>
                    <td>${s.percentage}%</td>
                </tr>`;
            });
        }

        document.getElementById("reportTable").innerHTML = output;
    })
    .catch(err => {
        console.error("Fetch error:", err);
        alert("Something went wrong. Check server.");
    });
}