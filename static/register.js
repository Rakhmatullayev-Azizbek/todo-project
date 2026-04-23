const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    registerMessage.textContent = "";
    registerMessage.classList.remove("success");

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    try {
        const response = await fetch("/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            registerMessage.textContent = data.detail || "Register failed";
            return;
        }

        registerMessage.textContent = "Register successful. Redirecting to login...";
        registerMessage.classList.add("success");

        setTimeout(() => {
            window.location.href = "/login-page";
        }, 1200);
    } catch (error) {
        registerMessage.textContent = "Something went wrong";
    }
});