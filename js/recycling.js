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
// ================
function showMessage(message, type = "success") {
    const box = document.getElementById("messageBox");
    if (!box) return;

    box.textContent = message;
    box.className = `message-box show ${type}`;

    setTimeout(() => {
        box.classList.remove("show");
    }, 6000);
}

// =================== DOMContentLoaded ===================
document.addEventListener("DOMContentLoaded", () => {

    // =================== Search ===================
    const searchInput = document.getElementById("searchInput");
    let timeout;

    if (searchInput) {
        searchInput.addEventListener("keyup", function () {
            clearTimeout(timeout);
            const value = this.value.trim();

            timeout = setTimeout(() => {
                if (value === "") {
                    loadRecycleProcess();
                } else {
                    filterLocal(value);
                }
            }, 400);
        });
    }

    // =================== Profile Modal ===================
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
        if (!token) showMessage("Incomplete login details!", "error");

        let firstName = localStorage.getItem("userFirstName") || "";
        let lastName = localStorage.getItem("userLastName") || "";
        let email = localStorage.getItem("email") || "";
        let address = localStorage.getItem("address") || "";
        let phone = localStorage.getItem("phone") || "";

        if (!email || !phone || !address) {
            try {
                const res = await fetch("http://renova.runasp.net/api/Account/profile", {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                });

                if (res.ok) {
                    const data = await res.json();
                    firstName = data.First_Name || firstName;
                    lastName = data.Last_Name || lastName;
                    email = data.Email || email;
                    address = data.Address || address;
                    phone = data.Phone || phone;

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
            if (el) {
                const key = id
                    .replace("firstName", "userFirstName")
                    .replace("lastName", "userLastName");
                el.value = localStorage.getItem(key) || "";
            }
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
        if (profileBtn && !profileBtn.contains(e.target)) {
            if (profileMenu) profileMenu.style.display = "none";
        }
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
                localStorage.setItem("userFirstName", body.First_Name);
                localStorage.setItem("userLastName", body.Last_Name);
                localStorage.setItem("email", body.Email);
                localStorage.setItem("address", body.Address);
                localStorage.setItem("phone", body.Phone);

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
            showMessage("❌ Server connection error.", "error");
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

    // =================== Logout ===================
    document.getElementById("logoutBtn")?.addEventListener("click", () => {
        showMessage("⏳ جاري تسجيل الخروج...", "info");

        setTimeout(() => {
            localStorage.removeItem("userFirstName");
            localStorage.removeItem("userLastName");
            localStorage.removeItem("email");
            localStorage.removeItem("phone");
            localStorage.removeItem("address");
            localStorage.removeItem("token");
            localStorage.removeItem("userId");

            if (modal) modal.style.display = "none";
            if (profileMenu) profileMenu.style.display = "none";

            window.location.href = "/sigin.html";
        }, 100);
    });

    // =================== تحميل الجدول ===================
    loadRecycleProcess();
});

// =================== Filter ===================
function filterLocal(name) {
    const rows = document.querySelectorAll("#recycleTableBody tr");

    rows.forEach(row => {
        const employeeName = row.children[2].textContent.toLowerCase();

        if (employeeName.includes(name.toLowerCase())) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }
    });
}

// =================== Load Table ===================
async function loadRecycleProcess() {
    try {
        const response = await fetch("http://renova.runasp.net/api/Recycleingprocess/get-all-recycle-process-page2");
        const processes = await response.json();
        populateTable(processes);
    } catch (error) {
        console.error("Error:", error);
    }
}

// =================== Populate Table ===================
function populateTable(processes) {
    const tableBody = document.getElementById("recycleTableBody");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    processes.forEach(process => {

        const customerName = `${process.customerFirstName} ${process.customerLastName}`.trim();
        const employeeName = `${process.employeeFirstName} ${process.employeeLastName}`.trim();
        const warehouseName = process.wareHouseName || "-";
        let statusText = process.status || "-";
        let statusClass = "fail";
        if (statusText.toLowerCase().includes("success")) statusClass = "done";

        let date = process.date
            ? new Date(process.date).toLocaleDateString("en-GB")
            : "-";

        let time = "-";
        if (process.time) {
            const [h, m] = process.time.split(":");
            let hour = parseInt(h);
            let period = "AM";

            if (hour >= 12) {
                period = "PM";
                if (hour > 12) hour -= 12;
            }
            if (hour === 0) hour = 12;

            time = `${hour}:${m} ${period}`;
        }

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${customerName || "-"}</td>
            <td>${employeeName || "-"}</td>
             <td>${warehouseName}</td>
            <td>${process.amount ?? 0}</td>
            <td>${process.points ?? 0}</td>
            <td>${date}</td>
            <td>${time}</td>
            <td>
                <span class="status ${statusClass}">
                    ${statusText}
                </span>
            </td>
        `;

        tableBody.prepend(tr);
    });
}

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