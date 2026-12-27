/* ==============================
   FORGOT PASSWORD
   Asks the server to send a link by email.
   js/reset-password.js opens after the link.
============================== */

const forgotForm = document.getElementById("forgot-password-form");
const forgotSentMessage = document.getElementById("forgot-sent");

forgotForm.addEventListener("submit", function (event) {

    event.preventDefault();

    runFormTask(forgotForm, "Link Not Sent", async function () {

        if (!SERVER_DATA) {
            throw new Error("The demo cannot send emails. This works in the live store.");
        }

        await sendToServer("POST", "auth/forgot-password", { email: forgotForm.elements.email.value });

        // The same message with or without an account
        forgotForm.hidden = true;
        forgotSentMessage.hidden = false;
    });
});
