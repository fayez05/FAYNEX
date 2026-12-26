/* ==================================================
   FAYNEX - ADMIN PROFILE
   The forms are in account.js, like the profile
   of the customers.
================================================== */


// The demo dashboard opens without a login
if (!SERVER_DATA) {

    document.querySelectorAll("[data-needs-login]").forEach(function (section) {
        section.hidden = true;
    });

    document.getElementById("demo-note").hidden = false;
}
