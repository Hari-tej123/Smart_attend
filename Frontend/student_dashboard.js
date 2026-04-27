function loadAttendance(){

const roll_no = localStorage.getItem("roll_no");

fetch("http://localhost:4001/api/student-attendance",{

method:"POST",
headers:{ "Content-Type":"application/json" },
body: JSON.stringify({ roll_no })

})
.then(res=>res.json())
.then(data=>{

let output="";

data.forEach(row=>{

let percent = (row.present/row.total)*100;

output += `
<tr>
<td>${row.course_name}</td>
<td>${row.present}</td>
<td>${row.total}</td>
<td>${percent.toFixed(2)}%</td>
</tr>
`;

});

document.getElementById("attendanceData").innerHTML=output;

});

}