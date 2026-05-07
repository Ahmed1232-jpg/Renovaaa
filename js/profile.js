// كود لجميع الصفحات المحمية
function protectRoute() {
    const userToken = localStorage.getItem('token');

    if (!userToken) {
        // لو مش مسجل، ممنوع يدخل هنا، وديه للـ Login
        window.location.href = '/sigin.html';
    }
}
protectRoute();
window.addEventListener("storage", function (event) {

    // 🔥 لو logout حصل في أي تاب
    if (event.key === "logout") {
        window.location.href = "/sigin.html";
    }

    // 🔥 لو login حصل
    if (event.key === "token" && event.newValue) {
        checkAuth();
    }
});
// =================== Profile Modal ===================
document.addEventListener("DOMContentLoaded", () => {

    const accountBtn = document.getElementById("accountBtn");
    const modal = document.getElementById("profileModal");
    const closeBtn = document.querySelector(".close-btn");
    const editBtn = document.getElementById("Editbtn");
    const saveBtn = document.getElementById("saveBtn");
    const userNameSpan = document.getElementById("userName");
    const profileBtn = document.getElementById("profileBtn");
    const profileMenu = document.getElementById("profileMenu");

    const inputIds = ["firstName", "lastName", "email", "address", "phone"];

    function setInputsDisabled(disabled) {
        inputIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                // خلي الإيميل disabled دايمًا
                if (id === "email") {
                    el.disabled = true;
                } else {
                    el.disabled = disabled;
                }
            }
        });
    }
    function showSaveBtn(show) {
        if (saveBtn) saveBtn.style.display = show ? "block" : "none";
    }

    function populateHeaderName() {
        const first = localStorage.getItem("userFirstName") || "";
        const last = localStorage.getItem("userLastName") || "";
        if (userNameSpan) userNameSpan.textContent = `${first} ${last}`;
    }

    setInputsDisabled(true);
    showSaveBtn(false);
    populateHeaderName();



    // =================== فتح Profile Modal ===================
    async function openProfile() {
        setInputsDisabled(true);
        showSaveBtn(false);

        const token = localStorage.getItem("token");
        if (!token)
            showMessage("Incomplete login details!", "error");

        let firstName = localStorage.getItem("userFirstName") || "";
        let lastName = localStorage.getItem("userLastName") || "";
        let email = localStorage.getItem("email") || "";
        let address = localStorage.getItem("address") || "";
        let phone = localStorage.getItem("phone") || "";

        if (!email || !phone || !address) {
            try {
                const res = await fetch("http://renova.runasp.net/api/Account/profile", {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" }
                });
                if (res.ok) {
                    const data = await res.json();
                    firstName = data.First_Name || firstName;
                    lastName = data.Last_Name || lastName;
                    email = data.Email || email;
                    address = data.Address || address;
                    phone = data.Phone || phone;

                    // تحديث localStorage
                    localStorage.setItem("userFirstName", firstName);
                    localStorage.setItem("userLastName", lastName);
                    localStorage.setItem("email", email);
                    localStorage.setItem("address", address);
                    localStorage.setItem("phone", phone);
                    populateHeaderName();
                }
            } catch (err) {
                console.error("Profile loading failed:", err);
            }
        }

        inputIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = localStorage.getItem(id.replace("firstName", "userFirstName")
                .replace("lastName", "userLastName")
                .replace("email", "email")
                .replace("address", "address")
                .replace("phone", "phone")) || "";
        });

        modal.style.display = "flex";
    }

    accountBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (profileMenu) profileMenu.style.display = "none";
        openProfile();
    });

    profileBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        profileMenu.style.display = profileMenu.style.display === "flex" ? "none" : "flex";
    });

    document.addEventListener("click", (e) => {
        if (!profileBtn.contains(e.target)) profileMenu.style.display = "none";
    });

    // =================== تفعيل التحرير ===================
    editBtn?.addEventListener("click", () => {
        setInputsDisabled(false);
        showSaveBtn(true);
        const firstInput = document.getElementById("firstName");
        if (firstInput) firstInput.focus();
    });

    // =================== حفظ التعديلات ===================
    saveBtn?.addEventListener("click", async () => {
        const token = localStorage.getItem("token");
        const userId = localStorage.getItem("userId");

        if (!token || !userId) {
            showMessage("❌ Incomplete login details!", "error");
            return;
        }
        const body = {
            First_Name: document.getElementById("firstName").value.trim(),
            Last_Name: document.getElementById("lastName").value.trim(),
            Email: document.getElementById("email").value.trim(),
            Address: document.getElementById("address").value.trim(),
            Phone: document.getElementById("phone").value.trim()
        };

        saveBtn.textContent = "Saving...";
        saveBtn.disabled = true;

        try {
            const res = await fetch(`http://renova.runasp.net/api/Account/edit-profile/${userId}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                // تحديث localStorage بعد الحفظ
                localStorage.setItem("userFirstName", body.First_Name);
                localStorage.setItem("userLastName", body.Last_Name);
                localStorage.setItem("email", body.Email);
                localStorage.setItem("address", body.Address);
                localStorage.setItem("phone", body.Phone);
                // localStorage.setItem("userId", res.id || res.Id || res.userId || res.ID);

                showMessage("✅ Edit successfully!");
                setInputsDisabled(true);
                showSaveBtn(false);
                populateHeaderName();
            } else {
                const txt = await res.text();
                showMessage("❌ Save failed: " + txt, "error");
            }
        } catch (err) {
            console.error(err);
            showMessage("❌Server connection error.", "error");
        } finally {
            saveBtn.textContent = "Save Changes";
            saveBtn.disabled = false;
        }
    });

    // =================== إغلاق المودال ===================
    closeBtn?.addEventListener("click", () => {
        modal.style.display = "none";
        setInputsDisabled(true);
        showSaveBtn(false);
    });

    modal?.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.style.display = "none";
            setInputsDisabled(true);
            showSaveBtn(false);
        }
    });

});

// =================== فتح Modal البروفايل ===================
const modal = document.getElementById("profileModal");
document.body.appendChild(modal);

document.getElementById("accountBtn").addEventListener("click", async (e) => {
    e.stopPropagation();
    document.getElementById("profileMenu").style.display = "none";
    modal.style.display = "flex";
});

// =================== massege#===================
let messageTimeout;
function showMessage(message, type = "success") {
    const box = document.getElementById("messageBox");
    if (!box) return;

    box.textContent = message;
    box.className = `message-box show ${type}`;

    setTimeout(() => {
        box.classList.remove("show");
    }, 6000);
}


function logout() {

    localStorage.setItem("logout", Date.now());
    // امسح البيانات
    localStorage.removeItem("userFirstName");
    localStorage.removeItem("userLastName");
    localStorage.removeItem("email");
    localStorage.removeItem("phone");
    localStorage.removeItem("address");
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userType");
    localStorage.removeItem("isLoggedIn");
    window.location.href = "/sigin.html";
}

document.getElementById("logoutBtn").addEventListener("click", () => {
    showMessage("⏳ جاري تسجيل الخروج...", "info");

    setTimeout(() => {
        // مسح كل البيانات المخزنة
        localStorage.removeItem("userFirstName");
        localStorage.removeItem("userLastName");
        localStorage.removeItem("email");
        localStorage.removeItem("phone");
        localStorage.removeItem("address");
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        // إخفاء المودال لو مفتوح
        const modal = document.getElementById("profileModal");
        if (modal) modal.style.display = "none";

        // إخفاء Profile Menu لو مفتوح
        const profileMenu = document.getElementById("profileMenu");
        if (profileMenu) profileMenu.style.display = "none";

        // إعادة توجيه لصفحة تسجيل الدخول
        window.location.href = "/sigin.html"; // عدل المسار حسب صفحة اللوج إن عندك
    }, 100); // 1500 ملي ثانية = 1.5 ثانية
});
// =================== Material Donut Chart ===================
document.addEventListener("DOMContentLoaded", async function () {
    const token = localStorage.getItem("token");

    const apiUrls = {
        can: "http://renova.runasp.net/api/Materials/Can",
        glass: "http://renova.runasp.net/api/Materials/Glass",
        plastic: "http://renova.runasp.net/api/Materials/Plastic",
        paper: "http://renova.runasp.net/api/Materials/Paper",
    };

    async function fetchMaterialData(url) {
        try {
            const response = await fetch(url, {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });
            const data = await response.json();
            return data || 0;
        } catch (err) {
            console.error("Fetch Error:", err);
            return 0;
        }
    }

    async function updateDashboard() {
        const canData = await fetchMaterialData(apiUrls.can);
        const glassData = await fetchMaterialData(apiUrls.glass);
        const plasticData = await fetchMaterialData(apiUrls.plastic);
        const paperData = await fetchMaterialData(apiUrls.paper);

        const total = canData + glassData + plasticData + paperData;

        const ctx = document.getElementById('donutChart').getContext('2d');

        if (window.myChart) window.myChart.destroy();

        window.myChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Can', 'Glass', 'Plastic', 'Paper'],
                datasets: [{
                    data: [canData, glassData, plasticData, paperData],
                    backgroundColor: ['#FF8A65', '#4DB6AC', '#6C63FF', '#A47555'],
                    borderWidth: 0
                }]
            },
            options: {
                cutout: '40%',
                responsive: true,
                plugins: {
                    legend: { display: false },
                    datalabels: {
                        color: '#fff',
                        font: { weight: 'bold', size: 16 },
                        formatter: function (value, context) {
                            const label = context.chart.data.labels[context.dataIndex];
                            return `${label}\n${value}`;
                        }
                    },
                    tooltip: { enabled: true },
                }
            },
            plugins: [
                ChartDataLabels,
                {
                    afterDraw: function (chart) {
                        const { ctx, width, height } = chart;
                        ctx.save();
                        ctx.font = '28px Arial';
                        ctx.fillStyle = '#2E7D32';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(total, width / 2, height / 2);
                        ctx.restore();
                    }
                }
            ]
        });
    }

    updateDashboard();
});

// =================== Employees Table ===================
document.addEventListener("DOMContentLoaded", async function () {
    const token = localStorage.getItem("token");

    async function apiGet(url) {
        try {
            const res = await fetch(url, {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });

            return await res.json();
        } catch (err) {
            console.error("API GET Error:", err);
            return [];
        }
    }

    async function populateEmployeeTable() {
        try {
            const employees = await apiGet(
                "http://renova.runasp.net/api/Employee/get-employee-page2"
            );

            const tableBody = document.getElementById("employeeTableBody");
            tableBody.innerHTML = "";

            employees.forEach(emp => {

                let statusClass = "";
                const st = emp.status?.toLowerCase();

                if (st === "break") statusClass = "break";
                else if (st === "shift") statusClass = "shift";
                else if (st === "absent") statusClass = "absent";

                const fullName = `${emp.first_Name || ""} ${emp.last_Name || ""}`.trim();

                const tr = document.createElement("tr");

                tr.innerHTML = `
                    <td>${fullName || "-"}</td>
                    <td>${emp.email || "-"}</td>
                    <td>${emp.address || "-"}</td>
                    <td><span class="status ${statusClass}">${emp.status || "-"}</span></td>
                `;

                tableBody.prepend(tr);
            });

        } catch (err) {
            console.error("Error fetching employees:", err);
        }
    }

    await populateEmployeeTable();
});

// =================== Recycling Table ===================
document.addEventListener("DOMContentLoaded", async function () {

    const token = localStorage.getItem("token");

    // =================== GET DATA ===================
    async function fetchRecyclingData() {
        try {
            const res = await fetch("http://renova.runasp.net/api/Recycleingprocess", {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });

            const data = await res.json();
            return Array.isArray(data) ? data : [];
        } catch (err) {
            console.error("Error fetching Recycling Process:", err);
            return [];
        }
    }

    // =================== RENDER TABLE ===================
    async function populateRecyclingTable() {

        const tableBody = document.getElementById("processTableBody");
        if (!tableBody) return;

        const data = await fetchRecyclingData();

        tableBody.innerHTML = "";

        data.forEach(item => {

            // =================== DATE ===================
            let formattedDate = "--";
            if (item.date) {
                const d = new Date(item.date);
                if (!isNaN(d)) {
                    formattedDate = d.toLocaleDateString("en-GB");
                }
            }

            // =================== TIME ===================
            let formattedTime = "--";
            if (item.time) {
                const [hours, minutes] = item.time.split(":");

                let h = parseInt(hours);
                const ampm = h >= 12 ? "PM" : "AM";

                h = h % 12;
                h = h ? h : 12;

                formattedTime = `${h}:${minutes} ${ampm}`;
            }
            // =================== STATUS ===================
            let statusClass = "";
            const status = (item.status || "").toLowerCase().trim();
            // const status = item.status?.toLowerCase();
            if (status === "fail") {
                statusClass = "fail";
            } else if (status === "success") {
                statusClass = "success";
            } else {
                statusClass = "fail";
            }


            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${item.id}</td>
                <td>${item.amount ?? ""}</td>
                <td>${item.points ?? ""}</td>
                <td>${formattedDate}</td>
                <td>${formattedTime}</td>
                <td>
                    <span class="status ${statusClass}">
                        ${item.status ?? ""}
                    </span>
                </td>
            `;

            tableBody.prepend(tr);
        });
    }
    //    totalRecycling

    async function updateTotalRecycling() {
        const totalElement = document.getElementById("totalRecycling");
        if (!totalElement) return;
        const token = localStorage.getItem("token");
        try {
            const response = await fetch("http://renova.runasp.net/api/Recycleingprocess/get-total-recycle-process", {
                headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" }
            });
            const totalData = await response.json();
            totalElement.textContent = totalData || 0;
        } catch (err) {
            console.error("Error fetching total recycling:", err);
            totalElement.textContent = "0";
        }
    }

    await populateRecyclingTable();
    await updateTotalRecycling();
});

// =================== Stars ===================
document.addEventListener("DOMContentLoaded", async function () {

    async function getCount(url) {
        try {
            const res = await fetch(url);
            const data = await res.json();
            return Array.isArray(data) ? data.length : data || 0;
        } catch {
            return 0;
        }
    }

    function updateStars(containerId, rating) {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = "";
        for (let i = 1; i <= 5; i++) {
            container.innerHTML += `<i class="${i <= rating ? "fa-solid" : "fa-regular"} fa-star"></i>`;
        }
    }

    const one = await getCount("http://renova.runasp.net/api/Reviews/one-star");
    const two = await getCount("http://renova.runasp.net/api/Reviews/two-star");
    const three = await getCount("http://renova.runasp.net/api/Reviews/three-star");
    const four = await getCount("http://renova.runasp.net/api/Reviews/four-star");
    const five = await getCount("http://renova.runasp.net/api/Reviews/five-star");

    document.getElementById("oneStar").innerText = one;
    document.getElementById("twoStar").innerText = two;
    document.getElementById("threeStar").innerText = three;
    document.getElementById("fourStar").innerText = four;
    document.getElementById("fiveStar").innerText = five;

    // النجوم = التقييم مش العدد
    updateStars("oneStarStars", 1);
    updateStars("twoStarStars", 2);
    updateStars("threeStarStars", 3);
    updateStars("fourStarStars", 4);
    updateStars("fiveStarStars", 5);
});


