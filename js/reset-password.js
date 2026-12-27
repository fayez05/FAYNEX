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

    confirmNewPassword.setCustomValidity(isSame ? "" : t("register.passwordsDoNotMatch"));
}

newPassword.addEventListener("input", checkNewPasswords);
confirmNewPassword.addEventListener("input", checkNewPasswords);


/* ---------- Save the Password ---------- */

resetForm.addEventListener("submit", function (event) {

    event.preventDefault();

    runFormTask(resetForm, t("account.passwordNotChanged"), async function () {

        if (!SERVER_DATA) {
            throw new Error(t("notice.demoHasNoEmails"));
        }

        await sendToServer("POST", "auth/reset-password", {
            token: window.location.hash.slice(1),
            password: newPassword.value
        });

        // Not in the history, because the link does not work anymore
        window.location.replace("login.html?reset=true");
    });
});
