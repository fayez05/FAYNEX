
/* ==============================
   1. REGISTER ELEMENTS
============================== */

const registerForm = document.getElementById("register-form");

const registerFirstName = document.getElementById("register-first-name");
const registerLastName = document.getElementById("register-last-name");
const registerEmail = document.getElementById("register-email");
const registerPhone = document.getElementById("register-phone");
const registerPassword = document.getElementById("register-password");
const registerConfirmPassword = document.getElementById("register-confirm-password");
const registerLanguage = document.getElementById("register-language");

fillLanguageList(registerLanguage, pageLanguage);

// The user came from Checkout: keep the way back there
const isCheckoutRegister =
    new URLSearchParams(window.location.search).get("checkout") === "true";

if (isCheckoutRegister) {
    document.querySelector('a[href="login.html"]').href = "login.html?checkout=true";
}


/* ==============================
   2. PASSWORD MATCH CHECK
============================== */

function checkPasswordsMatch() {

    if (registerConfirmPassword.value && registerConfirmPassword.value !== registerPassword.value) {

        registerConfirmPassword.setCustomValidity(t("register.passwordsDoNotMatch"));

    } else {

        registerConfirmPassword.setCustomValidity("");

    }
}


if (registerPassword && registerConfirmPassword) {

    registerPassword.addEventListener("input", checkPasswordsMatch);
    registerConfirmPassword.addEventListener("input", checkPasswordsMatch);

}


/* ==============================
   3. HANDLE REGISTER
============================== */

function goToLogin(email) {
    sessionStorage.setItem("faynexRegisteredEmail", email);

    window.location.href = "login.html?registered=true"
        + (isCheckoutRegister ? "&checkout=true" : "");
}

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();


        /* Validate Form */

        checkPasswordsMatch();

        if (!registerForm.checkValidity()) {

            registerForm.reportValidity();

            return;

        }


        /* Get Form Values */

        const firstName = registerFirstName.value.trim();
        const lastName = registerLastName.value.trim();
        const email = registerEmail.value.trim().toLowerCase();
        const phone = registerPhone.value.trim();
        const password = registerPassword.value;
        const language = registerLanguage.value;


        /* Check Empty Names (spaces only) */

        if (!firstName || !lastName) {

            showNotification(
                t("register.enterNames"),
                t("register.nameRequired"),
                "error"
            );

            return;

        }


        /* Create the Account on the Server */

        if (SERVER_DATA) {
            await runFormTask(registerForm, t("register.notCreated"), async function () {
                await sendToServer("POST", "auth/register", {
                    firstName, lastName, email, phone, password, language
                });
                goToLogin(email);
            });

            return;
        }


        /* Check Email Is Not Used */

        if (findUserByEmail(email)) {

            showNotification(
                t("register.usedEmail"),
                t("register.usedEmailTitle"),
                "error"
            );

            registerEmail.focus();

            return;

        }


        /* Create User */

        const newUser = {
            id: "USR-" + Date.now(),
            firstName,
            lastName,
            email,
            phone,
            passwordHash: await hashPassword(password),
            language,
            createdAt: new Date().toISOString()
        };


        /* Save User */

        const users = getUsers();

        users.push(newUser);

        saveUsers(users);


        /* Go to Login Page */

        goToLogin(email);

    });

}
