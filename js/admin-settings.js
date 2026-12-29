
/* ==================================================
   FAYNEX - ADMIN SETTINGS
   Saved in the database, or in localStorage
   ("faynexSettings") in the demo.
   main.js shows the email, phone and address
   in the footer of the store pages.
================================================== */


/* ==============================
   1. SETTINGS ELEMENTS
============================== */

const settingsForm = document.getElementById("settings-form");

const SETTINGS_FIELDS = {
    storeName: document.getElementById("settings-name"),
    storeEmail: document.getElementById("settings-email"),
    storePhone: document.getElementById("settings-phone"),
    storeAddress: document.getElementById("settings-address"),
    storeWebsite: document.getElementById("settings-website")
};


/* ==============================
   2. LOAD SETTINGS
============================== */

function fillSettingsForm() {

    const settings = getStoreSettings();

    Object.entries(SETTINGS_FIELDS).forEach(function ([key, input]) {
        input.value = settings[key] || "";
    });
}


/* ==============================
   3. SAVE SETTINGS
============================== */

settingsForm.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!settingsForm.checkValidity()) {
        settingsForm.reportValidity();
        return;
    }

    const settings = {};

    Object.entries(SETTINGS_FIELDS).forEach(function ([key, input]) {
        settings[key] = input.value.trim();
    });

    if (!settings.storeName || !settings.storePhone || !settings.storeAddress) {
        showNotification(t("adminSettings.fillRequired"), t("contact.missing"), "error");
        return;
    }

    if (SERVER_DATA) {
        runFormTask(settingsForm, t("adminSettings.notSaved"), async function () {
            const result = await sendToServer("PUT", "admin/settings", settings);

            SERVER_DATA.settings = result.settings;
            showNotification(t("adminSettings.saved"), t("adminSettings.savedTitle"));
        });

        return;
    }

    localStorage.setItem("faynexSettings", JSON.stringify(settings));

    showNotification(t("adminSettings.saved"), t("adminSettings.savedTitle"));
});


/* ==============================
   4. POINTS (points.js)
============================== */

const pointsForm = document.getElementById("points-form");
const pointsActiveInput = document.getElementById("points-active");
const pointsPerDinarInput = document.getElementById("points-per-dinar");
const pointsForDinarInput = document.getElementById("points-for-dinar");

function fillPointsForm() {

    const { isActive, pointsPerDinar, pointsForDinar } = getPointsSettings();

    pointsActiveInput.checked = isActive;
    pointsPerDinarInput.value = pointsPerDinar;
    pointsForDinarInput.value = pointsForDinar;

    showPointsHint();
}

// How much a customer gets back, so a wrong number is easy to see
function showPointsHint() {

    const percent = Number(pointsPerDinarInput.value) / Number(pointsForDinarInput.value) * 100;

    document.getElementById("points-hint").textContent = pointsForm.checkValidity()
        ? t("adminPoints.hint", { percent: Number(percent.toFixed(2)) })
        : "";
}

pointsForm.addEventListener("input", showPointsHint);

pointsForm.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!pointsForm.checkValidity()) {
        pointsForm.reportValidity();
        return;
    }

    const settings = {
        isActive: pointsActiveInput.checked,
        pointsPerDinar: Number(pointsPerDinarInput.value),
        pointsForDinar: Number(pointsForDinarInput.value)
    };

    runFormTask(pointsForm, t("adminSettings.notSaved"), async function () {

        if (SERVER_DATA) {
            const result = await sendToServer("PUT", "admin/points-settings", settings);
            SERVER_DATA.pointsSettings = result.pointsSettings;
        } else {
            localStorage.setItem("faynexPointsSettings", JSON.stringify(settings));
        }

        showNotification(t("adminPoints.saved"), t("adminSettings.savedTitle"));
    });
});


/* ==============================
   5. INITIALIZE SETTINGS PAGE
============================== */

fillSettingsForm();
fillPointsForm();
