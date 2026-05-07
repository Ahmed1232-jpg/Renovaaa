
// // }
// document.querySelector(".btn").addEventListener("click", async function (e) {
//     e.preventDefault();

//     const passwordRegex =
//         /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{12}$/;

//     const data = {
//         first_Name: document.querySelector(".fName").value.trim(),
//         last_Name: document.querySelector(".lName").value.trim(),
//         email: document.querySelector(".email").value.trim(),
//         phone: document.querySelector(".phoneNumber").value.trim(),
//         password: document.querySelector(".pass").value,
//         confirmPassword: document.querySelector(".confirmpass").value
//     };

//     // helper functions
//     function showError(selector, message) {
//         const box = document.querySelector(selector).closest(".input-box");
//         const msg = box.querySelector(".message");
//         msg.innerText = message;
//         msg.style.display = "block";
//         msg.classList.add("error");
//     }

//     function clearError(selector) {
//         const box = document.querySelector(selector).closest(".input-box");
//         const msg = box.querySelector(".message");
//         msg.innerText = "";
//         msg.style.display = "none";
//     }

//     // clear all errors
//     [".fName", ".lName", ".email", ".phoneNumber", ".pass", ".confirmpass"]
//         .forEach(clearError);

//     let hasError = false;

//     // First name
//     if (!data.first_Name) {
//         showError(".fName", "First name is required");
//         hasError = true;
//     }

//     // Last name
//     if (!data.last_Name) {
//         showError(".lName", "Last name is required");
//         hasError = true;
//     }

//     // Email
//     if (!data.email) {
//         showError(".email", "Email is required");
//         hasError = true;
//     } else if (!/^[a-zA-Z0-9@._-]+$/.test(data.email)) {
//         showError(".email", "Email must not contain special characters");
//         hasError = true;
//     }

//     // Phone
//     // Phone
//     if (!data.phone) {
//         showError(".phoneNumber", "Phone number is required");
//         hasError = true;
//     } else if (!/^\d{1,11}$/.test(data.phone)) {
//         showError(".phoneNumber", "Phone number must be at 11 digits");
//         hasError = true;
//     }


//     // Password
//     if (!passwordRegex.test(data.password)) {
//         showError(
//             ".pass",
//             "Password must be  12 characters, must be at least 1 Special Character,1 Numeric Character,1 Uppercase LetterA"
//         );
//         hasError = true;
//     }

//     // Confirm password
//     if (!data.confirmPassword) {
//         showError(".confirmpass", "Please confirm your password");
//         hasError = true;
//     } else if (data.password !== data.confirmPassword) {
//         showError(".confirmpass", "Passwords do not match");
//         hasError = true;
//     }

//     if (hasError) return;

//     // API
//     const response = await fetch("http://renova.runasp.net/api/Account/User-Register", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(data)
//     });

//     const res = await response.json();
//     console.log(res);

//     if (response.ok) {
//         // حفظ التوكن لو رجع
//         if (res.token) localStorage.setItem("token", res.token);

//         // اظهار رسالة نجاح
//         const successMsg = document.getElementById("success-msg");
//         successMsg.innerText = "Signup successful!";
//         successMsg.classList.add("show");


//         // اختفاء الرسالة بعد 3 ثواني
//         setTimeout(() => {
//             successMsg.classList.remove("show");
//         }, 4000);

//         // لو تحب ترجّع المستخدم للصفحة بعد 3 ثواني
//         setTimeout(() => { window.location.href = "/sigin.html"; }, 5000);
//     } else {
//         showError(".email", res.message || "Something went wrong");
//     }

// });


