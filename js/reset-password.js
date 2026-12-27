/* ==============================
   RESET PASSWORD
   Opened from the link in the email:
   reset-password.html#<token>
============================== */

const resetForm = document.getElementById("reset-password-form");
const newPassword = document.getElementById("new-password");
const confirmNewPassword = document.getElementById("confirm-new-password");


/* ---------- Password Match Check ---------- */

function checkNewPasswords() {
    const isSame = newPassword.value.trim() === confirmNewPassword.value.trim();

    confirmNewPassword.setCustomValidity(isSame ? "" : "Passwords do not match.");
}

newPassword.addEventListener("input", checkNewPasswords);
confirmNewPassword.addEventListener("input", checkNewPasswords);


/* ---------- Save the Password ---------- */

resetForm.addEventListener("submit", function (event) {

    event.preventDefault();

    runFormTask(resetForm, "Password Not Changed", async function () {

        if (!SERVER_DATA) {
            throw new Error("The demo cannot send emails. This works in the live store.");
        }

        await sendToServer("POST", "auth/reset-password", {
            token: window.location.hash.slice(1),
            password: newPassword.value
        });

        // Not in the history, because the link does not work anymore
        window.location.replace("login.html?reset=true");
    });
});
