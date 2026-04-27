document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const messageEl = document.getElementById("message");

    const passwordPattern =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%&*!])[A-Za-z\d@#$%&*!]{8,}$/;
    if (!passwordPattern.test(password)) {
        messageEl.innerText = "Weak password";
        return;
    }
    try {
        const response = await fetch("http://localhost:5001/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, username, password })
        });
        const data = await response.json();
        messageEl.innerText = data.message;
    } catch (error) {
        console.log(error);
        messageEl.innerText = "Server error";
    }
});