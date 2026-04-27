function loadAssignedCourses() {

    const role = localStorage.getItem("role");
    const user_id = localStorage.getItem("user_id");

    if (!user_id || role !== "faculty") {
        alert("Session expired. Please login again.");
        window.location.href = "login.html";
        return;
    }

    fetch("http://localhost:4000/api/faculty-courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fac_id: user_id })
    })
    .then(response=>response.json())
    .then(data=>{

        let output = "<h3>Your Assigned Courses</h3>";

        if(data.length === 0){
            output += "<p>No courses assigned</p>";
        } else {
            data.forEach(course=>{
                output += `
                <label>
                    <input type="radio" 
                           name="facultyCourse" 
                           value="${course.course_id}">
                    ${course.course_id} - 
                    ${course.course_name} 
                    (Sem ${course.semester})
                </label>
                <br><br>
                `;
            });
            output += `<button onclick="proceedCourse()">Continue</button>`;
        }

        document.getElementById("facultyCourses").innerHTML = output;
    });
}
function proceedCourse(){

    const selected = document.querySelector('input[name="facultyCourse"]:checked');

    if(!selected){
        alert("Select a course");
        return;
    }

    const course_id = selected.value;

    localStorage.setItem("course_id", course_id);

    window.location.href = "take_attendance.html";
}
