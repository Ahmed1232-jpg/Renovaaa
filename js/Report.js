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

// ================= GLOBAL DATA =================
let allProcesses = [];
// ================= INIT =================
document.addEventListener("DOMContentLoaded", function () {
    loadRecycleProcess();
    updateTotalRecycling();
    updateTotalSuccessful();
    setupSearch();
});

// ================= SEARCH =================
function setupSearch() {
    const searchInput = document.getElementById("searchInput");
    if (!searchInput) return;

    let timeout;

    searchInput.addEventListener("keyup", function () {
        clearTimeout(timeout);

        const value = this.value.trim().toLowerCase();

        timeout = setTimeout(() => {
            if (value === "") {
                populateTable(allProcesses);
            } else {
                filterData(value);
            }
        }, 400);
    });
}

// ================= FILTER =================
function filterData(value) {
    const filtered = allProcesses.filter(p => {
        const emp = `${p.employeeFirstName ?? ""} ${p.employeeLastName ?? ""}`.toLowerCase();
        const cust = `${p.customerFirstName ?? ""} ${p.customerLastName ?? ""}`.toLowerCase();
        const id = (p.id ?? "").toString().toLowerCase();

        return emp.includes(value) || cust.includes(value) || id.includes(value);
    });

    populateTable(filtered);
}

// ================= GET DATA =================
async function loadRecycleProcess() {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(
            "http://renova.runasp.net/api/Recycleingprocess/get-all-recycle-process-page2",
            {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        allProcesses = await response.json();
        console.log("Recycle Data:", allProcesses);

        populateTable(allProcesses);

    } catch (error) {
        console.error("Error fetching recycle process:", error);
    }
}

// ================= FILL TABLE =================
function populateTable(processes) {
    const tableBody = document.getElementById("recycleTableBody");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    processes.forEach(process => {

        // FULL NAMES
        const customerName =
            `${process.customerFirstName ?? ""} ${process.customerLastName ?? ""}`.trim() || "-";

        const employeeName =
            `${process.employeeFirstName ?? ""} ${process.employeeLastName ?? ""}`.trim() || "-";
        const warehouseName = process.wareHouseName || "-";

        // STATUS
        let statusText = process.status || "-";
        let statusClass = "fail";

        const st = statusText.toLowerCase();

        if (st === "done" || st === "success" || st === "seccussfully") {
            statusClass = "done";
        }

        // DATE
        let date = "-";
        if (process.date) {
            const d = new Date(process.date);
            if (!isNaN(d.getTime())) {
                date = d.toLocaleDateString("en-GB");
            }
        }

        // TIME
        let time = "-";
        if (process.time) {
            const [hours, minutes] = process.time.split(":");

            let h = parseInt(hours);
            let period = "AM";

            if (h >= 12) {
                period = "PM";
                if (h > 12) h -= 12;
            }

            if (h === 0) h = 12;

            time = `${h}:${minutes} ${period}`;
        }

        // ROW
        const row = `
        <tr>
            <td>${customerName}</td>
            <td>${employeeName}</td>
             <td>${warehouseName}</td>
            <td>${process.amount || 0}</td>
            <td>${process.points || 0}</td>
            <td>${date}</td>
            <td>${time}</td>
            <td>
                <span class="status ${statusClass}">
                    ${statusText}
                </span>
            </td>
        </tr>
        `;

        tableBody.innerHTML = row + tableBody.innerHTML;
    });
}

// ================= TOTAL =================
async function updateTotalRecycling() {
    const token = localStorage.getItem("token");
    const totalElement = document.getElementById("totalRecycling");
    if (!totalElement) return;

    try {
        const response = await fetch(
            "http://renova.runasp.net/api/Recycleingprocess/get-total-recycle-process",
            {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const totalData = await response.json();
        totalElement.textContent = totalData || 0;

    } catch (err) {
        console.error("Error fetching total recycling:", err);
        totalElement.textContent = "0";
    }
}

// ================= SUCCESSFUL TOTAL =================
async function updateTotalSuccessful() {
    const token = localStorage.getItem("token");
    const successElement = document.getElementById("totalSuccessful");
    if (!successElement) return;

    try {
        const response = await fetch(
            "http://renova.runasp.net/api/Recycleingprocess/get-total-successful-recycle-process",
            {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const data = await response.json();
        successElement.textContent = data || 0;

    } catch (error) {
        console.error("Error fetching successful processes:", error);
        successElement.textContent = "0";
    }
}

// ===========البروفايل===============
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



    function resetProfileState() {
        setInputsDisabled(true);
        showSaveBtn(false);
    }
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
// ===============logout============
function logout() {

    localStorage.setItem("logout", Date.now());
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
