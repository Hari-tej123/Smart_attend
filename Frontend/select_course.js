function continue_next(){

  const role = localStorage.getItem("role");
  const user_id = localStorage.getItem("user_id");

  if (!user_id || role !== "student") {
      alert("Session expired. Please login again.");
      window.location.href = "login.html";
      return;
  }

  let sem = document.getElementById("sem").value;

  fetch("http://localhost:3000/api/courses",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({ rollno: user_id, sem: sem })
  })
  .then(response=>response.json())
  .then(data=>{
      let output = "<h3>Select Course</h3>";

      if(data.length === 0){
          output += "<p>No courses found</p>";
      } else {
          data.forEach(element=>{
              output += `
              <label>
              <input type="radio" name="course" value="${element.course_id}">
              ${element.course_id} - ${element.course_name}
              </label><br>`;
          });
      }

      document.getElementById("courses").innerHTML = output;
  });
}
