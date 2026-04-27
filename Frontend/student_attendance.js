function loadAttendance(){

const roll_no = localStorage.getItem("roll_no");
const course_id = localStorage.getItem("course_id");

if(!roll_no || !course_id){
alert("Session expired. Login again.");
window.location.href="login.html";
return;
}

fetch("http://localhost:4001/api/get-attendance",{
method:"POST",
headers:{ "Content-Type":"application/json" },
body: JSON.stringify({ roll_no, course_id })
})
.then(res=>res.json())
.then(data=>{

let output="";
let present=0;

data.forEach(row=>{

output += `
<tr>
<td>${row.date}</td>
<td>${row.status}</td>
</tr>
`;

if(row.status==="Present"){
present++;
}

});

document.getElementById("attendanceTable").innerHTML=output;

let total=data.length;

if(total===0){
document.getElementById("percentage").innerText="Attendance Percentage: 0%";
return;
}

let percentage=(present/total)*100;

document.getElementById("percentage").innerText=
"Attendance Percentage: "+percentage.toFixed(2)+"%";

});

}