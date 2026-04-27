async function continue_next() {

  const role = localStorage.getItem("role");
  const user_id = localStorage.getItem("user_id");
  const roll_no = localStorage.getItem("roll_no"); 

  if (!user_id || role !== "student") {
      alert("Session expired. Please login again.");
      window.location.href = "login.html";
      return;
  }

let sem = document.getElementById("sem").value;

  try {
      const response = await fetch("http://localhost:3000/api/courses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rollno: roll_no, sem: sem })
      });
      const data = await response.json();
      let output = "<h3>Select Course</h3>";
      if (data.length === 0) {
          output += "<p>No courses found</p>";
      } else {
          data.forEach(element => {
              output += `
              <label>
              <input type="radio" name="course" value="${element.course_id}">
              ${element.course_id} - ${element.course_name}
              </label><br>`;
          });
      }
      document.getElementById("courses").innerHTML = output;
  } catch (error) {
      console.error("Error fetching courses:", error);
      alert("Something went wrong!");
  }
}

function selectCourse(){
  const selected = document.querySelector('input[name="course"]:checked');
  if(!selected){
    alert("Please select a course");
    return;
  }
  const course_id = selected.value;
  localStorage.setItem("course_id", course_id);
  window.location.href = "student_attendance.html";
}