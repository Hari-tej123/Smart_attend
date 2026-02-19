document.getElementById("registerForm").addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = document.getElementById("email").value;
    const username = parseInt(document.getElementById("username").value);
    const password = document.getElementById("password").value;

    const studentPattern = /^[0-9]{6}@student\.nitandhra\.ac\.in$/;
    const facultyPattern = /^[a-zA-Z.]+@faculty\.nitandhra\.ac\.in$/;

    if (!studentPattern.test(email) && !facultyPattern.test(email)) {
        document.getElementById("message").innerText =
            "Only institute students or faculty allowed";
        return;
    }

    try {
        const response = await fetch("http://localhost:5001/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, username, password })
        });

        const data = await response.json();
        document.getElementById("message").innerText = data.message;

    } catch (error) {
        document.getElementById("message").innerText = "Server error";
    }
});
