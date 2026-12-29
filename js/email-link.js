/* ==============================
   EMAIL LINK
   Opened from a link in an email:
   confirm-email.html#<token>
   leave-newsletter.html#<token>

   It waits for a click, because some email programs
   open every link to check it.
============================== */

const emailLinkForm = document.getElementById("email-link-form");
const emailLinkDone = document.getElementById("email-link-done");

emailLinkForm.addEventListener("submit", function (event) {

    event.preventDefault();

    runFormTask(emailLinkForm, t("emailLink.notDone"), async function () {

        if (!SERVER_DATA) {
            throw new Error(t("notice.demoHasNoEmails"));
        }

        await sendToServer("POST", emailLinkForm.dataset.path, { token: window.location.hash.slice(1) });

        emailLinkForm.hidden = true;
        emailLinkDone.hidden = false;
    });
});
