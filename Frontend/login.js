async function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (!username || !password) {
        alert("Enter username and password");
        return;
    }
    if (username.length < 6) {
        alert("Username must be at least 6 characters");
        return;
    }
    try {
        const response = await fetch("http://localhost:5000/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (data.success) {
            localStorage.setItem("user_id", data.user_id);
            localStorage.setItem("email", data.email);
            localStorage.setItem("role", data.role);

            if (data.role==="student") {
                localStorage.setItem("roll_no", data.roll_no);
                window.location.href = "select_course.html";
            } 
            else if (data.role==="faculty") {
                window.location.href = "faculty_selection.html";
            }

        } else {
            alert(data.message || "Invalid credentials");
        }

    } catch (error) {
        alert("Server error");
    }
}