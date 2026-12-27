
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
            "You have been logged out.",
            "Logged Out"
        );

        return;

    }

    if (urlParams.get("deleted") === "true") {

        showNotification(
            "Your account has been deleted.",
            "Account Deleted"
        );

        return;

    }

    if (urlParams.get("reset") === "true") {

        showNotification(
            "Your password has been changed. Please log in.",
            "Password Changed"
        );

        return;

    }

    if (urlParams.get("registered") !== "true") {

        if (isCheckoutLogin) {
            showNotification(
                "Please log in or create an account to complete your order.",
                "Login Required",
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
        "Your account has been created. Please log in.",
        "Account Created"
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
            await runFormTask(loginForm, "Login Failed", async function () {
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
                "The email or password is incorrect.",
                "Login Failed",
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
