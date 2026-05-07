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


//  ========== رسم الكارت ===========
document.addEventListener("DOMContentLoaded", async function () {

    await renderReviewsChart();   // يرسم الشارت من الداتا بيز
    activateStars();              // يظبط شكل النجوم في الكروت
    await loadReviewsCards();     // يضيف الكروت من الـ API

});
// =============================
//  1) تفعيل شكل النجوم في الكروت
// =============================
function activateStars() {

    document.querySelectorAll('.stars').forEach(starContainer => {

        const rating = parseInt(starContainer.dataset.rating);
        const stars = starContainer.querySelectorAll('i');

        stars.forEach((star, index) => {

            if (index < rating) {
                star.classList.add('fa-solid', 'filled');
                star.classList.remove('fa-regular');
            } else {
                star.classList.remove('fa-solid', 'filled');
                star.classList.add('fa-regular');
            }

        });

    });

}


// =============================
//  2) جلب عدد كل تقييم من الـ API
// =============================
async function renderReviewsChart() {

    try {
        const [
            oneStar,
            twoStar,
            threeStar,
            fourStar,
            fiveStar
        ] = await Promise.all([

            fetch("http://renova.runasp.net/api/Reviews/one-star").then(r => r.json()),
            fetch("http://renova.runasp.net/api/Reviews/two-star").then(r => r.json()),
            fetch("http://renova.runasp.net/api/Reviews/three-star").then(r => r.json()),
            fetch("http://renova.runasp.net/api/Reviews/four-star").then(r => r.json()),
            fetch("http://renova.runasp.net/api/Reviews/five-star").then(r => r.json())

        ]);

        // لو الـ API بيرجع Array ناخد الطول
        const starCounts = [
            Array.isArray(oneStar) ? oneStar.length : oneStar,
            Array.isArray(twoStar) ? twoStar.length : twoStar,
            Array.isArray(threeStar) ? threeStar.length : threeStar,
            Array.isArray(fourStar) ? fourStar.length : fourStar,
            Array.isArray(fiveStar) ? fiveStar.length : fiveStar
        ];

        createChart(starCounts);

    }
    catch (error) {
        console.error("Error loading reviews data:", error);
    }
}

// =============================
//  3) إنشاء الشارت
// =============================
function createChart(starCounts) {

    const ctx = document.getElementById('reviewChart').getContext('2d');

    new Chart(ctx, {
        type: 'bar',

        data: {
            labels: ['', '1★', '2★', '3★', '4★', '5★', ''],
            
            datasets: [{
                data: [null, ...starCounts, null],
                backgroundColor: [
                    'transparent',
                    '#537FF1',
                    '#FFAE4C',
                    '#3CC3DF',
                    '#FF928A',
                    '#8979FF',
                    'transparent'
                ],
                categoryPercentage: 1,
                barPercentage: 1
            }]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            plugins: {

                legend: { display: false },

                // ================= TOOLTIP =================
                tooltip: {
                    enabled: true,
                    displayColors: false,

                    callbacks: {
                        title: function (context) {
                            return ""; // ❌ كده نخفي labels من tooltip
                        },
                        label: function (context) {
                            return ` ${context.parsed.y} Stars`;
                        }
                    }
                },

                // ================= DATA LABELS =================
                datalabels: {
                    color: '#000000',
                    anchor: 'center',
                    align: 'center',
                    font: {
                        weight: 'bold',
                        size: 12
                    },
                    formatter: function (value) {
                        return value;
                    }
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    max: 12,
                    ticks: {
                        stepSize: 2,
                        display: true,
                        callback: function (value) {
                            return value;
                        }
                    },
                    grid: { borderDash: [5, 5] }
                }
            }
        },

        // لازم عشان الداتا لابلز تشتغل
        plugins: [ChartDataLabels]
    });
}


const REVIEWS_LIMIT = 4; // الحد الأقصى للكروت اللي تظهر على الصفحة
async function loadReviewsCards() {
    const cardsContainer = document.querySelector(".cards");
    try {
        const response = await fetch("http://renova.runasp.net/api/Reviews");
        if (!response.ok) throw new Error("Failed to fetch reviews");
        const reviews = await response.json();

        cardsContainer.innerHTML = "";

        reviews.slice(0, REVIEWS_LIMIT).forEach(review => {
            const starHtml = Array.from({ length: 5 }, (_, i) =>
                `<i class="fa${i < review.rating ? '-solid filled' : '-regular'} fa-star"></i>`
            ).join('');

            const card = `
                <div class="card">
                    <img src="/images/Frame 36 (1).svg" alt="" />
                    <div>
                        <b>${review.first_Name} ${review.last_Name}</b><br>
                        <small>${review.email}</small>
                        <div class="stars" data-rating="${review.stars}">
                            ${starHtml}
                        </div>
                        <p>${review.review}</p>
                        <div class="time">${review.time}</div>
                    </div>
                </div>
            `;
            cardsContainer.insertAdjacentHTML("beforeend", card);
        });

        activateStars(); // بعد ما نضيف الكروت نعمل stars
    } catch (err) {
        console.error(err);
        cardsContainer.innerHTML = "<p>Failed to load reviews</p>";
    }
}

const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", async function () {
    const stars = parseInt(this.value); // مهم جدًا

    // لو فاضي يرجع كل الريفيوز
    if (!stars) {
        loadReviewsCards();
        return;
    }

    // لو المستخدم كتب حاجة مش رقم من 1 لـ 5
    if (stars < 1 || stars > 5) {
        return;
    }

    try {
        const response = await fetch(`http://renova.runasp.net/api/Reviews/filterByStars?stars=${stars}`);
        if (!response.ok) throw new Error("Failed");

        const reviews = await response.json();
        renderReviews(reviews);

    } catch (err) {
        console.error(err);
    }
});
function renderReviews(reviews) {
    const cardsContainer = document.querySelector(".cards");
    cardsContainer.innerHTML = "";

    reviews.forEach(review => {
        const starHtml = Array.from({ length: 5 }, (_, i) =>
            `<i class="fa${i < review.rating ? '-solid filled' : '-regular'} fa-star"></i>`
        ).join('');

        const card = `
            <div class="card">
                <img src="/images/Frame 36 (1).svg" alt="" />
                <div>
                    <b>${review.first_Name} ${review.last_Name}</b><br>
                    <small>${review.email}</small>
                    <div class="stars" data-rating="${review.stars}">
                        ${starHtml}
                    </div>
                    <p>${review.review}</p>
                    <div class="time">${review.time}</div>
                </div>
            </div>
        `;

        cardsContainer.insertAdjacentHTML("beforeend", card);
    });

    activateStars();
}