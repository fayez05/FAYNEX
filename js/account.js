/* ==================================================
   FAYNEX - ACCOUNT FORMS
   Name, picture, email, and password. Shared by the
   customer profile and the admin profile, and needs
   main.js loaded first.

   After every change the page gets the event
   "faynex:account-changed", and shows the new data.
================================================== */


/* ==============================
   1. ACCOUNT ELEMENTS
============================== */

const accountForm = document.getElementById("profile-edit-form");
const languageForm = document.getElementById("language-form");
const emailForm = document.getElementById("email-form");
const passwordForm = document.getElementById("password-form");
const deleteAccountForm = document.getElementById("delete-account-form");

const accountPicture = document.getElementById("account-picture");
const pictureInput = document.getElementById("picture-input");
const changePictureButton = document.getElementById("change-picture-btn");
const removePictureButton = document.getElementById("remove-picture-btn");


/* ==============================
   2. READ AND SAVE THE ACCOUNT
============================== */

// The demo dashboard has no login, so admin.js keeps its admin
const isAdminAccount = Boolean(document.querySelector(".dashboard-content"));

function getAccount() {
    return isAdminAccount ? getAdminAccount() : getCurrentUser();
}

function showAccount(account, message, title) {

    if (isAdminAccount) {
        saveAdminAccount(account);
    } else {
        setCurrentUser(account);
    }

    fillAccountForm();
    document.dispatchEvent(new CustomEvent("faynex:account-changed"));
    showNotification(message, title);
}

// The demo saves the accounts in this browser
function saveDemoAccount(changes) {

    if (isAdminAccount) {
        return { ...getAdminAccount(), ...changes };
    }

    const users = getUsers();
    const user = users.find(item => item.id === getCurrentUser().id);

    if (!user) {
        throw new Error("Your account was not found. Please log in again.");
    }

    Object.assign(user, changes);

    try {
        saveUsers(users);
    } catch (error) {
        throw new Error("The browser storage is full. Try a smaller image.", { cause: error });
    }

    return user;
}

async function checkDemoPassword(password) {

    const user = getUsers().find(item => item.id === getCurrentUser().id);

    if (!user || user.passwordHash !== await hashPassword(password)) {
        throw new Error("The current password is incorrect.");
    }
}


/* ==============================
   3. FORM HELPERS
============================== */

function fillAccountForm() {

    const account = getAccount();

    accountForm.elements.firstName.value = account.firstName;
    accountForm.elements.lastName.value = account.lastName;
    accountForm.elements.phone.value = account.phone || "";
    document.getElementById("current-email").textContent = account.email;

    accountPicture.src = getAccountImageSrc(account);
    removePictureButton.hidden = !account.image;
}

// Runs the task only if the fields are correct.
// task gets the values of the form.
function connectAccountForm(form, errorTitle, task) {

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        runFormTask(form, errorTitle, function () {
            return task(Object.fromEntries(new FormData(form)));
        });
    });
}

// The second field must be the same as the first
function connectConfirmField(form, name, confirmName, message) {

    const field = form.elements[name];
    const confirmField = form.elements[confirmName];

    function checkFields() {
        const isSame = field.value.trim().toLowerCase() === confirmField.value.trim().toLowerCase();
        const isPasswordSame = field.value.trim() === confirmField.value.trim();

        confirmField.setCustomValidity((field.type === "email" ? isSame : isPasswordSame) ? "" : message);
    }

    field.addEventListener("input", checkFields);
    confirmField.addEventListener("input", checkFields);
}


/* ==============================
   4. NAME AND PHONE
============================== */

connectAccountForm(accountForm, "Profile Not Updated", async function (values) {

    const firstName = values.firstName.trim();
    const lastName = values.lastName.trim();
    const phone = values.phone.trim();

    if (!firstName || !lastName) {
        throw new Error("Please enter your first and last name.");
    }

    const changes = { firstName, lastName, phone };
    const account = SERVER_DATA
        ? (await sendToServer("PUT", "account", changes)).user
        : saveDemoAccount(changes);

    showAccount(account, "Your profile has been updated.", "Profile Updated");
});


/* ==============================
   5. PICTURE
============================== */

changePictureButton.addEventListener("click", function () {
    pictureInput.click();
});

// Both buttons wait until the picture is saved
async function savePicture(task, message, title) {

    changePictureButton.disabled = true;
    removePictureButton.disabled = true;

    try {
        showAccount(await task(), message, title);
    } catch (error) {
        showNotification(error.message, "Picture Not Saved", "error");
    } finally {
        changePictureButton.disabled = false;
        removePictureButton.disabled = false;
    }
}

pictureInput.addEventListener("change", function () {

    const file = pictureInput.files[0];

    // The same file can be chosen again later
    pictureInput.value = "";

    if (!file) {
        return;
    }

    savePicture(async function () {

        // The browser makes the picture smaller before it is sent
        const imageData = await resizeImage(file, 300).catch(function () {
            throw new Error("This image could not be read. Try another one.");
        });

        return SERVER_DATA
            ? (await sendToServer("PUT", "account/image", createImageFile(imageData))).user
            : saveDemoAccount({ image: imageData });

    }, "Your new picture has been saved.", "Picture Saved");
});

removePictureButton.addEventListener("click", function () {
    savePicture(async function () {
        return SERVER_DATA
            ? (await sendToServer("DELETE", "account/image")).user
            : saveDemoAccount({ image: "" });
    }, "Your picture has been removed.", "Picture Removed");
});


/* ==============================
   MAIN LANGUAGE
============================== */

if (languageForm && getAccount()) {

    fillLanguageList(languageForm.elements.language, getAccount().language ?? getMainLanguage() ?? pageLanguage);

    connectAccountForm(languageForm, t("account.languageNotSaved"), async function ({ language }) {

        const account = SERVER_DATA
            ? (await sendToServer("PUT", "account/language", { language })).user
            : saveDemoAccount({ language });

        if (isAdminAccount) {
            saveAdminAccount(account);
        } else {
            setCurrentUser(account);
        }

        openInAccountLanguage(account);
        window.location.reload();
    });
}


/* ==============================
   6. EMAIL AND PASSWORD
   Both need the current password, so nobody can take
   the account from an open computer.
============================== */

connectConfirmField(emailForm, "email", "confirmEmail", "Emails do not match.");
connectConfirmField(passwordForm, "newPassword", "confirmPassword", "Passwords do not match.");

connectAccountForm(emailForm, "Email Not Changed", async function (values) {

    const { currentPassword } = values;
    const email = values.email.trim().toLowerCase();

    let account;

    if (SERVER_DATA) {
        account = (await sendToServer("PUT", "account/email", { currentPassword, email })).user;
    } else {

        await checkDemoPassword(currentPassword);

        const emailOwner = findUserByEmail(email);

        if (emailOwner && emailOwner.id !== getCurrentUser().id) {
            throw new Error("This email is already used by another account.");
        }

        account = saveDemoAccount({ email });
    }

    emailForm.reset();
    showAccount(account, "Use the new email the next time you log in.", "Email Changed");
});

connectAccountForm(passwordForm, "Password Not Changed", async function ({ currentPassword, newPassword }) {

    if (SERVER_DATA) {
        await sendToServer("PUT", "account/password", { currentPassword, newPassword });
    } else {
        await checkDemoPassword(currentPassword);
        saveDemoAccount({ passwordHash: await hashPassword(newPassword) });
    }

    passwordForm.reset();
    showNotification("Your password has been changed.", "Password Changed");
});


/* ==============================
   7. DELETE THE ACCOUNT
   Only on the customer profile
============================== */

const FINISHED_STATUSES = ["Delivered", "Cancelled"];

// Old orders stay for the sales numbers, without the customer
async function deleteDemoAccount(password) {

    await checkDemoPassword(password);

    const user = getCurrentUser();
    const isMine = order => order.userId === user.id
        || String(order.customer?.email || "").toLowerCase() === user.email;

    const orders = getAllOrders();

    if (orders.some(order => isMine(order) && !FINISHED_STATUSES.includes(order.status))) {
        throw new Error("You have an order that has not arrived yet. Cancel it or wait until it is delivered.");
    }

    localStorage.setItem("faynexOrders", JSON.stringify(orders.map(function (order) {
        return isMine(order) ? {
            ...order,
            userId: null,
            customer: { firstName: "Deleted", lastName: "Customer", email: "", phone: "" },
            shippingAddress: {
                country: order.shippingAddress?.country,
                governorate: order.shippingAddress?.governorate
            }
        } : order;
    })));

    localStorage.setItem("faynexReviews",
        JSON.stringify(getAllReviews().filter(review => review.userId !== user.id)));

    saveUsers(getUsers().filter(item => item.id !== user.id));

    ["faynexCurrentUser", "faynexLastOrder", "faynexCart", "faynexFavorites"]
        .forEach(name => localStorage.removeItem(name));
}

if (deleteAccountForm) {
    connectAccountForm(deleteAccountForm, "Account Not Deleted", async function ({ password }) {

        const isSure = await askToConfirm(
            "Delete Account",
            "Your account, reviews, cart, and wishlist will be deleted. This cannot be undone.",
            "Delete"
        );

        if (!isSure) {
            return;
        }

        if (SERVER_DATA) {
            await waitForSaves();
            await sendToServer("POST", "account/delete", { password });
        } else {
            await deleteDemoAccount(password);
        }

        window.location.href = "login.html?deleted=true";
    });
}


/* ==============================
   8. INITIALIZE ACCOUNT FORMS
============================== */

// Guests are on their way to the Login page
if (getAccount()) {
    fillAccountForm();
}
