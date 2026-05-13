document.addEventListener("DOMContentLoaded", async () => {
    const menuItems = document.querySelectorAll(".sidebar ul li");

    // Highlight active menu item
    menuItems.forEach(item => {
        item.addEventListener("click", () => {
            menuItems.forEach(i => i.classList.remove("active"));
            item.classList.add("active");
        });
    });

    // Fetch admin dashboard data from backend
    async function fetchDashboardData() {
        try {
            const response = await fetch("http://localhost:5000/api/admin/dashboard", {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            const data = await response.json();

            if (response.ok) {
                document.getElementById("total-donations").textContent = data.totalDonations;
                document.getElementById("pending-requests").textContent = data.pendingRequests;
                document.getElementById("registered-ngos").textContent = data.registeredNGOs;
                document.getElementById("available-inventory").textContent = data.availableInventory;
            } else {
                console.error("Error fetching data:", data.message);
            }
        } catch (error) {
            console.error("❌ Fetch Error:", error);
        }
    }

    fetchDashboardData();
});
