
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

document.getElementById("showRegister").addEventListener("click", (e) => {
    e.preventDefault();

    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
});

document.getElementById("showLogin").addEventListener("click", (e) => {
    e.preventDefault();

    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");
});


const message = document.getElementById("message");

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        const response = await fetch("http://127.0.0.1:8000/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (response.ok) {
            message.textContent = "Login successful! Welcome " + data.username;
            message.style.color = "green";

            localStorage.setItem("user_id", data.user_id);
            window.location.href = "dashboard.html";

        } else {
            message.textContent = data.detail || "Invalid login credentials";
            message.style.color = "red";
        }

    } catch (error) {
        message.textContent = "Cannot connect to server";
        message.style.color = "red";
    }
});


registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("regUsername").value;
    const email = document.getElementById("regEmail").value;
    const password = document.getElementById("regPassword").value;

    try {
        const response = await fetch("http://127.0.0.1:8000/users", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (response.ok) {
            message.textContent = "Registration successful! Please login.";
            message.style.color = "green";

            registerForm.reset();

            registerForm.classList.add("hidden");
            loginForm.classList.remove("hidden");

            document.getElementById("loginEmail").value = email;

        } else {
            message.textContent = data.detail || "Registration failed";
            message.style.color = "red";
        }

    } catch (error) {
        message.textContent = "Cannot connect to server";
        message.style.color = "red";
    }
});
