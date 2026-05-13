document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("You need to login first!");
        window.location.href = "auth.html";
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/auth/profile", {
            method: "GET",
            headers: { "Authorization": token },
        });

        const data = await response.json();
        if (response.ok) {
            document.getElementById("user-name").innerText = data.user.name;
            document.getElementById("donation-count").innerText = data.user.donations || 0;
            document.getElementById("request-count").innerText = data.user.requests || 0;
        } else {
            alert("Session expired, please login again!");
            localStorage.removeItem("token");
            window.location.href = "auth.html";
        }
    } catch (error) {
        console.error("Error loading dashboard:", error);
    }

    // Logout Functionality
    document.getElementById("logout").addEventListener("click", () => {
        localStorage.removeItem("token");
        window.location.href = "auth.html";
    });
});
