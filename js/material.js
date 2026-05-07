
function showConfirm(message) {
    return new Promise((resolve) => {
        document.querySelectorAll(".global-message").forEach(m => m.remove());

        const overlay = document.createElement("div");
        overlay.className = "confirm-overlay";

        overlay.innerHTML = `
            <div class="confirm-box">
                <p>${message}</p>
                <div class="confirm-actions">
                    <button class="confirm-yes">Yes</button>
                    <button class="confirm-no">No</button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        setTimeout(() => {
            overlay.classList.add("show");
        }, 10);

        const yesBtn = overlay.querySelector(".confirm-yes");
        const noBtn = overlay.querySelector(".confirm-no");

        const close = (value) => {
            overlay.classList.remove("show");
            setTimeout(() => {
                overlay.remove();
                resolve(value);
            }, 300);
        };

        yesBtn.addEventListener("click", () => close(true));
        noBtn.addEventListener("click", () => close(false));

        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) close(false);
        });
    });
}

function showMessage(text, type = "success") {
    const msg = document.createElement("div");
    msg.className = `global-message ${type}`;
    msg.innerText = text;
    document.body.appendChild(msg);

    setTimeout(() => {
        msg.style.opacity = "1";
        msg.style.transform = "translateX(-50%) translateY(0)";
    }, 10);

    setTimeout(() => {
        msg.style.opacity = "0";
        msg.style.transform = "translateX(-50%) translateY(-20px)";
    }, 2500);

    setTimeout(() => {
        msg.remove();
    }, 3500);
}

// ================= IMAGES =================
const materialImages = {
    plastic: "../images/image.svg",
    glass: "../images/image (1).svg",
    paper: "../images/Frame.svg",
    can: "../images/image (2).svg"
};

// ================= DOMContentLoaded =================
document.addEventListener("DOMContentLoaded", function () {
    loadMaterials();

    const actionBtn = document.getElementById("actionBtn");
    actionBtn.dataset.action = "add";
    actionBtn.innerHTML = `<i class="fa fa-plus"></i> Add`;
    actionBtn.onclick = handleAction;
});

// ================= GET =================
async function loadMaterials() {
    try {
        const response = await fetch("http://renova.runasp.net/api/Materials/get-material-page");
        let materials = await response.json();

        materials.sort((a, b) => String(a.id).localeCompare(String(b.id)));
        populateMaterialTable(materials);

    } catch (error) {
        console.error("Error:", error);
    }
}

// ================= TABLE =================
const tableBody = document.getElementById("MaterialBody");
const actionBtn = document.getElementById("actionBtn");

function populateMaterialTable(materials) {
    tableBody.innerHTML = "";

    materials.forEach(material => {
        const row = document.createElement("tr");

        const tdCheck = document.createElement("td");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "row-check";
        tdCheck.appendChild(checkbox);
        row.appendChild(tdCheck);

        const tdMaterial = document.createElement("td");
        tdMaterial.textContent = material.material;
        row.appendChild(tdMaterial);

        const tdType = document.createElement("td");
        const img = document.createElement("img");
        const key = material.material.toLowerCase().trim();
        img.src = materialImages[key] || "../images/default.svg";
        img.style.width = "50px";
        img.style.height = "45px";
        tdType.appendChild(img);
        row.appendChild(tdType);

        const tdTraining = document.createElement("td");
        tdTraining.textContent = material.training;
        row.appendChild(tdTraining);

        row.dataset.id = material.id;
        tableBody.appendChild(row);
    });
}

// ================= MODAL =================
const modal = document.getElementById("addModal");

function openModal() {
    modal.style.display = "flex";
}

function closeModal() {
    modal.style.display = "none";
}

// ================= ADD =================
async function addMaterial() {
    const name = document.getElementById("materialName").value.trim();

    if (!name) {
        showMessage("Please enter material name", "error");
        return;
    }


    try {
        const response = await fetch("http://renova.runasp.net/api/Materials/add-material", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                Id: "",
                Material: name,
                Training: "Upload"
            })
        });

        const result = await response.json();
        console.log(result);
        if (!response.ok) {
            throw new Error(result);
        }

        appendRow(result);
        toggleActionBtn();
        document.getElementById("materialName").value = "";
        closeModal();
        showMessage("Material added successfully!", "success");

    } catch (error) {
        console.error(error);
        showMessage("Error adding material", "error");
    }
}

// ================= CHECKBOX =================
tableBody.addEventListener("change", function (e) {
    if (e.target.classList.contains("row-check")) {
        toggleActionBtn();
    }
});

function toggleActionBtn() {
    const anyChecked = Array.from(tableBody.querySelectorAll(".row-check"))
        .some(cb => cb.checked);


    if (anyChecked) {
        actionBtn.innerHTML = `<i class="fa fa-trash"></i> Delete`;
        actionBtn.dataset.action = "delete";
        actionBtn.classList.add("delete-btn"); 
    }  else {
        actionBtn.innerHTML = `<i class="fa fa-plus"></i> Add`;
        actionBtn.dataset.action = "add";
        actionBtn.classList.remove("delete-btn"); // 👈 هنا
    }
}

// ================= HANDLE ACTION =================
function handleAction() {
    const action = actionBtn.dataset.action;

    if (action === "add") {
        openModal();
    } else {
        deleteSelected();
    }
}

// ================= DELETE =================

async function deleteSelected() {
    const checked = Array.from(tableBody.querySelectorAll(".row-check"))
        .filter(cb => cb.checked);

    if (!checked.length) return;

    const ok = await showConfirm(`Are you sure you want to delete ${checked.length} material(s)?`);
    if (!ok) return;

    for (let cb of checked) {
        const row = cb.closest("tr");
        const id = row.dataset.id;
        const name = row.children[1].textContent.trim();

        try {
            const response = await fetch(
                `http://renova.runasp.net/api/Materials/delete-material/${id}`,
                { method: "DELETE" }
            );
            console.log("DELETE ID:", id);
            if (response.ok) {
                row.remove();
                showMessage(`"${name}" deleted successfully!`, "success");
            } else {
                showMessage(`Failed to delete "${name}"`, "error");
            }

        } catch (error) {
            console.error(error);
            showMessage("Connection error", "error");
        }
    }

    toggleActionBtn();
}

// ================= APPEND ROW =================
function appendRow(material) {
    const row = document.createElement("tr");

    row.dataset.id = material.id; // 👈 ده أهم سطر

    row.innerHTML = `
        <td><input type="checkbox" class="row-check"></td>
        <td>${material.material}</td>
        <td>
            <img src="${materialImages[material.material.toLowerCase().trim()] || '../images/default.svg'}"
                 width="50" height="45">
        </td>
        <td>${material.training}</td>
    `;

    tableBody.appendChild(row);
}