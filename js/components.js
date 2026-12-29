/* ==================================================
   SHARED COMPONENTS (Navbar & Footer)
   Edit them here once, and every page is updated.

   Usage in HTML:
   <site-navbar></site-navbar>
   <site-footer></site-footer>

   This file is loaded inside <head>, so the navbar
   appears immediately with the page.
================================================== */


/* ==============================
   1. PATH TO THE PROJECT ROOT
============================== */

// "" for index.html and "../" for the files inside pages/
const COMPONENTS_ROOT = document.currentScript
    .getAttribute("src")
    .split("js/components.js")[0];


/* ==============================
   2. MENU LINKS
   Used by the navbar and the footer.
   Add a new link here only.
============================== */

const SITE_LINKS = [
    { text: "nav.home", href: "index.html" },
    { text: "nav.shop", href: "pages/shop.html" },
    { text: "nav.categories", href: "pages/categories-customers.html" },
    { text: "nav.about", href: "pages/about.html" },
    { text: "nav.contact", href: "pages/contact.html" }
];

// Is this link the open page? The address of Home can end without index.html
function isOpenPage(link) {
    const getPath = path => path.replace(/index\.html$/, "");
    const linkPath = new URL(COMPONENTS_ROOT + link.href, window.location.href).pathname;

    return getPath(linkPath) === getPath(window.location.pathname);
}

function createSiteLinks() {
    return SITE_LINKS.map(function (link) {
        const current = isOpenPage(link) ? ' aria-current="page"' : "";

        return `<li><a href="${COMPONENTS_ROOT}${link.href}"${current}>${t(link.text)}</a></li>`;
    }).join("");
}


/* ==============================
   3. NAVBAR
============================== */

class SiteNavbar extends HTMLElement {

    connectedCallback() {

        this.innerHTML = `
            <nav class="navbar">

                <!-- Logo -->
                <div class="logo">
                    <a href="${COMPONENTS_ROOT}index.html">
                        <img src="${COMPONENTS_ROOT}images/FAYNEX-logo.webp" alt="${t("nav.logo")}">
                    </a>
                </div>


                <!-- Menu Links -->
                <ul class="nav-links">
                    ${createSiteLinks()}
                </ul>


                <!-- Icons -->
                <div class="nav-icons">

                    <!-- Language -->
                    ${createLanguageButton()}

                    <!-- Search -->
                    <div class="search-container">

                        <button class="search-toggle" type="button"
                            aria-label="${t("nav.openSearch")}" aria-expanded="false">
                            <i class="fa-solid fa-magnifying-glass"></i>
                        </button>

                        <form class="search-form"
                            action="${COMPONENTS_ROOT}pages/shop.html" method="GET" hidden>

                            <input
                                type="search"
                                name="search"
                                placeholder="${t("nav.searchHint")}"
                                aria-label="${t("nav.searchProducts")}"
                                autocomplete="off"
                            >

                            <button type="submit" aria-label="${t("nav.submitSearch")}">
                                <i class="fa-solid fa-arrow-right"></i>
                            </button>

                        </form>

                    </div>


                    <!-- Cart -->
                    <a href="${COMPONENTS_ROOT}pages/cart.html" class="cart-icon" aria-label="${t("nav.cart")}">

                        <i class="fa-solid fa-cart-shopping"></i>

                        <span class="cart-count">0</span>

                    </a>


                    <!-- Profile (main.js opens Profile when logged in) -->
                    <a href="${COMPONENTS_ROOT}pages/login.html" class="account-link" aria-label="${t("nav.account")}">
                        <i class="fa-solid fa-user"></i>
                    </a>

                </div>


                <!-- Mobile Menu Button -->
                <button class="menu-toggle" type="button"
                    aria-label="${t("nav.toggleMenu")}" aria-expanded="false">

                    <i class="fa-solid fa-bars"></i>

                </button>

            </nav>
        `;

    }

}

customElements.define("site-navbar", SiteNavbar);


/* ==============================
   4. FOOTER
   main.js fills the contact details
   from the dashboard Settings.
============================== */

class SiteFooter extends HTMLElement {

    connectedCallback() {

        this.innerHTML = `
            <footer class="footer">

                <div class="footer-container">

                    <!-- Logo & About -->
                    <div class="footer-box">

                        <h2>${t("common.storeName")}</h2>

                        <p>${t("footer.about")}</p>

                    </div>


                    <!-- Quick Links -->
                    <div class="footer-box">

                        <h3>${t("footer.quickLinks")}</h3>

                        <ul>
                            ${createSiteLinks()}
                        </ul>

                    </div>


                    <!-- Contact -->
                    <div class="footer-box">

                        <h3>${t("footer.contactUs")}</h3>

                        <p>${t("common.email")}: <bdi data-store-setting="storeEmail"></bdi></p>

                        <p>${t("common.phone")}: <bdi dir="ltr" data-store-setting="storePhone"></bdi></p>

                        <p data-store-setting="storeAddress"></p>

                    </div>

                </div>


                <div class="footer-bottom">

                    <p>${t("footer.rights")}</p>

                    <a href="${COMPONENTS_ROOT}pages/privacy.html">${t("footer.privacy")}</a>

                </div>

            </footer>
        `;

    }

}

customElements.define("site-footer", SiteFooter);


/* ==============================
   FORMS THAT ARE SENT TOO EARLY
   On a slow connection the customer can press the button
   before the scripts are ready. The browser would then send
   the form alone, with the password in the address.
============================== */

let isEarlyFormWaiting = false;

document.addEventListener("submit", function (event) {

    if (document.readyState !== "loading") {
        return;
    }

    event.preventDefault();
    event.stopPropagation();

    // Another click does not send it twice
    if (isEarlyFormWaiting) {
        return;
    }

    isEarlyFormWaiting = true;

    const { target: form, submitter } = event;

    document.addEventListener("DOMContentLoaded", function () {
        setTimeout(() => form.requestSubmit(submitter));
    }, { once: true });
}, true);


/* ==============================
   PAGES THAT JAVASCRIPT FILLS
============================== */

// All the scripts of the page have finished
document.addEventListener("DOMContentLoaded", function () {
    requestAnimationFrame(() => document.body.classList.remove("is-loading"));
});
