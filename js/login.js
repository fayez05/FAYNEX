
/* ==============================
   1. LOGIN ELEMENTS
============================== */

const loginForm = document.getElementById("login-form");

const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const loginRemember = document.getElementById("login-remember");

// The demo has no server to end a login, so it always remembers
loginRemember.closest(".remember-me").hidden = !SERVER_DATA;

// The demo cannot send emails
document.querySelector(".forgot-link").hidden = !SERVER_DATA;

// The user came from Checkout: return there after login
const isCheckoutLogin =
    new URLSearchParams(window.location.search).get("checkout") === "true";


/* ==============================
   2. AFTER REGISTER MESSAGE
============================== */

document.addEventListener("DOMContentLoaded", function () {

    const urlParams = new URLSearchParams(window.location.search);

    // A new account must return to Checkout too
    if (isCheckoutLogin) {
        document.querySelector('a[href="register.html"]').href =
            "register.html?checkout=true";
    }

    // Message after logout
    if (urlParams.get("loggedout") === "true") {

        showNotification(
            t("login.loggedOut"),
        t("login.loggedOutTitle")
        );

        return;

    }

    if (urlParams.get("deleted") === "true") {

        showNotification(
            t("login.accountDeleted"),
        t("login.accountDeletedTitle")
        );

        return;

    }

    if (urlParams.get("reset") === "true") {

        showNotification(
            t("login.passwordChanged"),
        t("account.passwordChangedTitle")
        );

        return;

    }

    if (urlParams.get("registered") !== "true") {

        if (isCheckoutLogin) {
            showNotification(
                t("login.toCompleteOrder"),
        t("notice.loginRequired"),
                "error"
            );
        }

        return;
    }

    // Fill the email that was just registered
    const registeredEmail = sessionStorage.getItem("faynexRegisteredEmail");

    if (registeredEmail && loginEmail) {

        loginEmail.value = registeredEmail;

        sessionStorage.removeItem("faynexRegisteredEmail");

        loginPassword.focus();

    }

    showNotification(
        t("login.accountCreated"),
        t("login.accountCreatedTitle")
    );

});


/* ==============================
   3. HANDLE LOGIN
============================== */

function openPageAfterLogin() {
    if (getCurrentUser()?.isAdmin) {
        window.location.href = "../dashboard/dashboard.html";
    } else if (isCheckoutLogin) {
        window.location.href = "checkout.html";
    } else {
        window.location.href = "../index.html";
    }
}

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();


        /* Validate Form */

        if (!loginForm.checkValidity()) {

            loginForm.reportValidity();

            return;

        }


        /* Log In on the Server */

        if (SERVER_DATA) {
            await runFormTask(loginForm, t("login.failed"), async function () {
                try {
                    const { user } = await sendToServer("POST", "auth/login", {
                        email: loginEmail.value,
                        password: loginPassword.value,
                        remember: loginRemember.checked
                    });

                    setCurrentUser(user);
                    openInAccountLanguage(user);

                    // A problem with the cart must not stop the login.
                    // An admin has no cart.
                    if (!user.isAdmin) {
                        await moveGuestCartToAccount().catch(console.warn);
                    }

                    openPageAfterLogin();
                } catch (error) {
                    loginPassword.value = "";
                    loginPassword.focus();
                    throw error;
                }
            });

            return;
        }


        /* Find User */

        const user = findUserByEmail(loginEmail.value);

        const passwordHash = await hashPassword(loginPassword.value);


        /* Check Email and Password */

        if (!user || user.passwordHash !== passwordHash) {

            showNotification(
                t("login.incorrect"),
                t("login.failed"),
                "error"
            );

            loginPassword.value = "";

            loginPassword.focus();

            return;

        }


        /* Save Logged In User */

        setCurrentUser(user);
        openInAccountLanguage(user);


        /* Go to Checkout or Home Page */

        openPageAfterLogin();

    });

}
