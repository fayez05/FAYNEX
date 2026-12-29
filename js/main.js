
/* ==================================================
   FAYNEX - CUSTOMER JAVASCRIPT
================================================== */


/* ==================================================
   1. NOTIFICATIONS
================================================== */

// It is on the page before the first message, because screen readers
// read only what changes inside it
const notificationArea = document.createElement("div");

notificationArea.className = "notification-area";
notificationArea.setAttribute("aria-live", "polite");
document.body.appendChild(notificationArea);

// link (optional): { text: "Login", href: "..." }
function showNotification(message, title = t("notice.success"), type = "success", link = null) {

    // Remove any existing notification
    const oldNotification = document.querySelector(
        ".faynex-notification"
    );

    if (oldNotification) {
        oldNotification.remove();
    }

    // Create notification element
    const notification = document.createElement("div");

    notification.className = "faynex-notification";

    // Error notifications use a red style
    const isError = type === "error";

    if (isError) {
        notification.classList.add("error");
    }

    // Create notification content safely
    const icon = document.createElement("div");
    icon.className = "notification-icon";
    icon.innerHTML = isError
        ? '<i class="fa-solid fa-exclamation"></i>'
        : '<i class="fa-solid fa-check"></i>';

    const content = document.createElement("div");
    content.className = "notification-content";

    const heading = document.createElement("h4");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = message;

    content.append(heading, paragraph);

    if (link) {
        const linkElement = document.createElement("a");
        linkElement.className = "notification-link";
        linkElement.href = link.href;
        linkElement.textContent = link.text;

        content.appendChild(linkElement);
    }

    const closeButton = document.createElement("button");
    closeButton.className = "notification-close";
    closeButton.setAttribute("aria-label", t("notice.close"));
    closeButton.innerHTML = '<i class="fa-solid fa-xmark"></i>';

    notification.append(icon, content, closeButton);

    // An error is read at once, everything else after the current sentence
    notificationArea.setAttribute("aria-live", isError ? "assertive" : "polite");
    notificationArea.appendChild(notification);

    // Close notification manually
    closeButton.addEventListener("click", function () {
        notification.remove();
    });

    // Automatically close after 3 seconds (6 when there is a link to click)
    setTimeout(function () {
        notification.remove();
    }, link ? 6000 : 3000);
}


// The keyboard skips the menu. The address stays the same, because some
// pages keep something after its "#".
const mainContent = document.getElementById("main-content");

if (mainContent) {

    const skipLink = document.createElement("a");

    skipLink.className = "skip-link";
    skipLink.href = "#main-content";
    skipLink.textContent = t("nav.skipToContent");

    skipLink.addEventListener("click", function (event) {
        event.preventDefault();
        mainContent.focus();
        mainContent.scrollIntoView();
    });

    document.body.prepend(skipLink);
}


// While a window is open, the keyboard and screen readers stay inside it.
// The answer is a function that ends this, and goes back to the button
// that opened the window.
function keepFocusInside(windowElement) {

    const openedBy = document.activeElement;
    const others = [...document.body.children].filter(function (element) {
        return element !== windowElement && element !== notificationArea && !element.inert;
    });

    others.forEach(element => element.inert = true);

    return function () {
        others.forEach(element => element.inert = false);
        (openedBy.isConnected ? openedBy : mainContent)?.focus({ preventScroll: true });
    };
}


// "٠٧٩ ١٢٣ ٤٥٦٧" and "00962 79-123-4567" too. server/src/users.js has the same rule.
function cleanPhone(phone) {
    return phone
        .replace(/[٠-٩]/g, digit => "٠١٢٣٤٥٦٧٨٩".indexOf(digit))
        .replace(/[\s()-]/g, "")
        .replace(/^00962/, "+962")
        .replace(/^\+9620/, "+962");
}

// When the customer leaves the field, or presses Enter in it
document.addEventListener("change", function ({ target }) {
    if (target.matches('input[type="tel"][pattern]')) {
        target.value = cleanPhone(target.value);
    }
});


// Asks before an important step. confirmText: the text of the button that does it.
// Returns true only if the customer agrees.
function askToConfirm(title, message, confirmText) {

    const confirmWindow = document.createElement("dialog");
    confirmWindow.className = "options-window";
    confirmWindow.setAttribute("aria-labelledby", "confirm-title");

    confirmWindow.innerHTML = `
        <form method="dialog" class="options-content">
            <h2 id="confirm-title"></h2>
            <p></p>
            <div class="confirm-actions">
                <button value="" class="options-add-btn confirm-cancel">${t("common.cancel")}</button>
                <button value="confirm" class="options-add-btn"></button>
            </div>
        </form>
    `;

    confirmWindow.querySelector("h2").textContent = title;
    confirmWindow.querySelector("p").textContent = message;
    confirmWindow.querySelector('[value="confirm"]').textContent = confirmText;

    document.body.appendChild(confirmWindow);
    confirmWindow.showModal();

    return new Promise(function (resolve) {
        // Also runs after the Escape key, with an empty value
        confirmWindow.addEventListener("close", function () {
            confirmWindow.remove();
            resolve(confirmWindow.returnValue === "confirm");
        });
    });
}


/* ==================================================
   2. SHOPPING CART
================================================== */

// Logged in customers have their cart on the server.
// Guests, and the demo, have it in this browser.
function getCart() {

    if (SERVER_DATA?.user) {
        return structuredClone(SERVER_DATA.cart);
    }

    return getSavedCart();
}

// The cart of this browser
function getSavedCart() {
    try {
        return (JSON.parse(localStorage.getItem("faynexCart")) || []).map(updateOldItem);
    } catch {
        return [];
    }
}

// Carts and orders that were saved before the options had only a storage size
function updateOldItem({ storage, ...item }) {
    return storage ? { ...item, option: storage } : item;
}

// Save cart products
function saveCart(cart) {

    if (SERVER_DATA?.user) {
        saveToAccount("cart", cart);
    } else {
        localStorage.setItem(
            "faynexCart",
            JSON.stringify(cart)
        );
    }

    if (typeof updateCartCount === "function") {
        updateCartCount();
    }
}


// Image path of a saved product (cart or order), for the files inside pages/.
// Products added from Home are saved as "images/...", others as "../images/..."
function getSavedImageSrc(image) {

    const savedImage = String(image || "");

    // No image, or an uploaded image
    if (!savedImage || /^(data:|\/uploads\/)/.test(savedImage)) {
        return savedImage;
    }

    return "../images/" + savedImage.split("/").pop();
}


// Of one product in one order, all its colors and options together.
// server/src/variants.js has the same number.
const MAX_PIECES = 5;

// How many pieces of this product are in the cart
function countPieces(cart, productName) {
    return cart.filter(item => item.name === productName)
        .reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
}

function showTooManyPieces(item) {
    showNotification(
        t("cart.tooManyPieces", { limit: MAX_PIECES, name: getItemName(item) }), t("cart.limitedQuantity"), "error"
    );
}

function showNotEnoughStock(item, stock) {
    showNotification(
        stock > 0
            ? t("cart.onlyAvailable", { stock, name: getItemName(item) })
            : t("checkout.outOfStock", { name: getItemName(item) }),
        t("cart.limitedStock"), "error"
    );
}

// After addItemToCart(): is the new quantity allowed? If not, it says why.
function canSaveCart(cart, product, variant) {

    const { quantity } = cart.find(function (item) {
        return item.name === product.name
            && (item.color || "") === (variant.color || "") && (item.option || "") === (variant.option || "");
    });

    if (countPieces(cart, product.name) > MAX_PIECES) {
        showTooManyPieces(product);
        return false;
    }

    if (quantity > Number(variant.stock)) {
        showNotEnoughStock(product, Number(variant.stock));
        return false;
    }

    return true;
}

// Add a product to the cart, with the chosen variant (products.js)
function addToCart(product, variant) {

    const cart = getCart();

    addItemToCart(cart, product, variant);

    if (!canSaveCart(cart, product, variant)) {
        return;
    }

    saveCart(cart);
    openPageAfterAdding(getCart, product.id, "pages/cart.html");
}

// The product page can add more than one
function addItemToCart(cart, product, variant, getQuantity = saved => saved + 1) {

    // Only the variants have them
    const color = variant.color || undefined;
    const option = variant.option || undefined;

    // Find the same product, color, and options in the cart
    const existingProduct = cart.find(function (item) {
        return item.name === product.name && item.color === color && item.option === option;
    });

    if (existingProduct) {
        existingProduct.quantity = getQuantity(existingProduct.quantity);
        return;
    }

    const colorImage = product.colors.find(item => item.name === color);

    cart.push({
        id: product.id,
        name: product.name,
        price: Number(variant.price),
        image: getProductImageSrc(colorImage || product, "../images/"),
        quantity: getQuantity(0),
        ...(color && { color }),
        ...(option && { option })
    });
}

// Opens the cart or the wishlist after adding a product to it.
// If the store refused the product, stay here with the message.
async function openPageAfterAdding(getList, productId, page) {

    await waitForSaves();

    if (getList().some(product => product.id === productId)) {
        window.location.href = COMPONENTS_ROOT + page;
    }
}

// Connect only Add to Cart buttons
function initializeCartButtons() {

    document.querySelectorAll(
        ".product-card .cart-btn"
    ).forEach(function (button) {

        // Prevent duplicate event listeners
        if (button.dataset.cartInitialized === "true") return;

        button.dataset.cartInitialized = "true";

        button.addEventListener("click", function () {

            const productCard = button.closest(".product-card");
            const product = getProductById(productCard.dataset.productId);

            if (!product) return;

            // Products with colors or options: choose them first
            if (hasVariants(product)) {
                openOptionsWindow(product, productCard.dataset.imagesPath);
            } else {
                addToCart(product, product);
            }

        });

    });
}


/* ---------- Product Options Window ---------- */

// The button still works, so customers can see the price
function showIfInStock(button, isInStock) {
    button.classList.toggle("out-of-stock", !isInStock);
    button.title = isInStock ? "" : t("product.outOfStock");
}

// Opens when a product with colors or options is added from its card
function openOptionsWindow(product, imagesPath) {

    let selectedVariant = getFirstVariant(product);

    const optionsWindow = document.createElement("dialog");
    optionsWindow.className = "options-window";
    optionsWindow.setAttribute("aria-labelledby", "options-window-title");

    optionsWindow.innerHTML = `
        <div class="options-content">

            <button type="button" class="options-close" aria-label="${t("common.close")}">
                <i class="fa-solid fa-xmark"></i>
            </button>

            <div class="options-product">
                <img class="options-image" alt="">
                <div>
                    <h2 id="options-window-title"></h2>
                    <p class="options-price"></p>
                </div>
            </div>

            <!-- One group for the color and each option -->
            <div class="options-groups"></div>

            <button type="button" class="options-add-btn">${t("product.addToCart")}</button>

        </div>
    `;

    const addButton = optionsWindow.querySelector(".options-add-btn");

    optionsWindow.querySelector("h2").textContent = getItemName(product);


    /* Model Buttons */

    const models = getProductModels(product);

    if (models.length > 0) {

        const group = document.createElement("div");

        group.className = "options-group";
        group.dataset.group = "model";
        group.innerHTML = `<h3>${t("product.model")}</h3><div class="options-values"></div>`;

        group.lastElementChild.append(...models.map(function (model) {

            const button = document.createElement("button");

            button.type = "button";
            button.textContent = getModelName(model);
            button.setAttribute("aria-pressed", String(model.id === product.id));
            showIfInStock(button, model.stock > 0);

            // Every model has its own colors, options, and prices
            button.addEventListener("click", function () {
                optionsWindow.close();
                openOptionsWindow(model, imagesPath);
            });

            return button;
        }));

        optionsWindow.querySelector(".options-groups").append(group);
    }


    /* Color and Option Buttons */

    const groups = getOptionGroups(product).map(function ({ name, position, values }) {

        const group = document.createElement("div");
        group.className = "options-group";
        group.dataset.group = name.toLowerCase();
        group.innerHTML = "<h3></h3><div></div>";

        const isColor = position === 0;
        const colorName = document.createElement("span");
        const title = group.querySelector("h3");

        colorName.className = "options-color-name";
        title.append(isColor ? t("product.color") + ": " : translateWord(product, name), isColor ? colorName : "");

        const container = group.querySelector("div");
        container.className = isColor ? "options-colors" : "options-values";

        const buttons = values.map(function (value) {

            const button = document.createElement("button");
            button.type = "button";

            if (isColor) {
                const colorImage = document.createElement("img");
                colorImage.src = getProductImageSrc(product.colors.find(color => color.name === value), imagesPath);
                colorImage.alt = "";
                button.setAttribute("aria-label", translateWord(product, value));
                button.appendChild(colorImage);
            } else {
                button.textContent = translateWord(product, value);
            }

            button.addEventListener("click", function () {
                selectedVariant = changeVariant(product, selectedVariant, position, value);
                updateOptionsWindow();
            });

            container.appendChild(button);

            return { button, value };
        });

        optionsWindow.querySelector(".options-groups").appendChild(group);

        return { position, buttons, colorName };
    });


    // Show the selected options, their image, and their price
    function updateOptionsWindow() {

        const color = product.colors.find(item => item.name === selectedVariant.color);
        const values = getVariantValues(selectedVariant);
        const isOutOfStock = Number(selectedVariant.stock) <= 0;

        optionsWindow.querySelector(".options-image").src = getProductImageSrc(color || product, imagesPath);

        optionsWindow.querySelector(".options-price").textContent =
            formatCurrency(addTax(selectedVariant.price));

        groups.forEach(function ({ position, buttons, colorName }) {

            colorName.textContent = translateWord(product, selectedVariant.color);

            buttons.forEach(function ({ button, value }) {
                button.setAttribute("aria-pressed", String(values[position] === value));
                showIfInStock(button, isValueInStock(product, selectedVariant, position, value));
            });
        });

        addButton.disabled = isOutOfStock;
        addButton.textContent = t(isOutOfStock ? "product.outOfStock" : "product.addToCart");
    }


    /* Add and Close */

    addButton.addEventListener("click", function () {
        optionsWindow.close();
        addToCart(product, selectedVariant);
    });

    optionsWindow.querySelector(".options-close").addEventListener("click", function () {
        optionsWindow.close();
    });

    // Close when clicking outside the window
    optionsWindow.addEventListener("click", function (event) {
        if (event.target === optionsWindow) {
            optionsWindow.close();
        }
    });

    // Also runs after the Escape key
    optionsWindow.addEventListener("close", function () {
        optionsWindow.remove();
    });

    updateOptionsWindow();

    document.body.appendChild(optionsWindow);
    optionsWindow.showModal();
}


/* ==================================================
   3. FAVORITES
================================================== */

// Get favorite products
function getFavorites() {

    if (SERVER_DATA) {
        return structuredClone(SERVER_DATA.wishlist);
    }

    try {
        return JSON.parse(
            localStorage.getItem("faynexFavorites")
        ) || [];
    } catch (error) {
        return [];
    }
}

// Save favorite products
function saveFavorites(favorites) {

    if (SERVER_DATA) {
        saveToAccount("wishlist", favorites);
        return;
    }

    localStorage.setItem(
        "faynexFavorites",
        JSON.stringify(favorites)
    );
}

// Update favorite button appearance
function updateFavoriteButton(button, isFavorite) {

    button.classList.toggle("is-favorite", isFavorite);

    button.setAttribute(
        "aria-pressed",
        String(isFavorite)
    );

    button.setAttribute(
        "aria-label",
        t(isFavorite ? "product.removeFromFavorites" : "product.addToFavorites")
    );

    button.textContent = isFavorite ? "❤️" : "♡";
}

// Connect favorite buttons
function initializeFavoriteButtons() {

    document.querySelectorAll(
        ".product-card .favorite-btn"
    ).forEach(function (button) {

        // Prevent duplicate event listeners
        if (button.dataset.favoriteInitialized === "true") return;

        button.dataset.favoriteInitialized = "true";

        const productCard = button.closest(".product-card");

        if (!productCard) return;

        const { productId } = productCard.dataset;
        const product = getProductById(productId);

        if (!product) return;

        const name = getItemName(product);

        // Restore saved favorite state (guests have no favorites)
        const favorites = getCurrentUser() ? getFavorites() : [];

        const isFavorite = favorites.some(function (product) {
            return product.id === productId;
        });

        updateFavoriteButton(button, isFavorite);

        // Favorite button click
        button.addEventListener("click", function () {

            // Only logged in users can save favorites
            if (!getCurrentUser()) {

                showNotification(
                    t("notice.loginForWishlist"),
                    t("notice.loginRequired"),
                    "error",
                    {
                        text: t("common.login"),
                        href: COMPONENTS_ROOT + "pages/login.html"
                    }
                );

                return;
            }

            const currentFavorites = getFavorites();

            const alreadyFavorite = currentFavorites.some(
                function (product) {
                    return product.id === productId;
                }
            );

            if (alreadyFavorite) {

                // Remove only from favorites
                const updatedFavorites = currentFavorites.filter(
                    function (product) {
                        return product.id !== productId;
                    }
                );

                saveFavorites(updatedFavorites);

                updateFavoriteButton(button, false);

                showNotification(
                    t("notice.removedFromFavorites", { name }),
                    t("notice.removedFromFavoritesTitle")
                );

            } else {

                // Read product information
                const priceText = productCard.querySelector(".price")
                    ?.textContent.trim();

                const image = productCard.querySelector(
                    ".product-image img"
                )?.getAttribute("src");

                const price = parseFloat(
                    (priceText || "").replace(/[^0-9.]/g, "")
                );

                // Add only to favorites
                currentFavorites.push({
                    id: productId,
                    name: product.name,
                    price: Number.isNaN(price) ? 0 : price,
                    image: image || ""
                });

                saveFavorites(currentFavorites);

                updateFavoriteButton(button, true);

                openPageAfterAdding(
                    getFavorites,
                    productCard.dataset.productId,
                    "pages/profile.html#wishlist"
                );

            }

        });

    });
}


/* ==================================================
   4. INITIALIZE CUSTOMER PAGE FUNCTIONS
================================================== */

document.addEventListener("DOMContentLoaded", function () {
    initializeCartButtons();
    initializeFavoriteButtons();
    initializeSearch();
    initializeMobileMenu();
    initializePasswordFields();
    document.querySelectorAll("textarea").forEach(initializeTextArea);

    if (SERVER_DATA?.isUnavailable) {
        showNotification(
            t("notice.storeNotAvailable"),
            t("notice.somethingWentWrong"),
            "error"
        );
    }
});



/* ==============================
   5. NAVBAR SEARCH
============================== */

function initializeSearch() {
    const searchContainers = document.querySelectorAll(".search-container");

    searchContainers.forEach(function (container) {
        const toggleButton = container.querySelector(".search-toggle");
        const searchForm = container.querySelector(".search-form");
        const searchInput = container.querySelector('input[name="search"]');

        if (!toggleButton || !searchForm || !searchInput) {
            return;
        }

        toggleButton.addEventListener("click", function () {
            const isOpening = searchForm.hidden;

            searchForm.hidden = !isOpening;
            toggleButton.setAttribute("aria-expanded", String(isOpening));

            if (isOpening) {
                searchInput.focus();
            }
        });

        document.addEventListener("click", function (event) {
            if (!container.contains(event.target)) {
                searchForm.hidden = true;
                toggleButton.setAttribute("aria-expanded", "false");
            }
        });

        searchInput.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                searchForm.hidden = true;
                toggleButton.setAttribute("aria-expanded", "false");
                toggleButton.focus();
            }
        });
    });
}


/* ==============================
   6. MOBILE MENU
============================== */

function initializeMobileMenu() {
    const navbar = document.querySelector(".navbar");

    if (!navbar) {
        return;
    }

    const menuToggle = navbar.querySelector(".menu-toggle");
    const navLinks = navbar.querySelector(".nav-links");

    if (!menuToggle || !navLinks) {
        return;
    }

    // Open or close the menu
    function setMenuState(isOpen) {
        navLinks.classList.toggle("open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));

        const icon = menuToggle.querySelector("i");

        if (icon) {
            icon.classList.toggle("fa-bars", !isOpen);
            icon.classList.toggle("fa-xmark", isOpen);
        }
    }

    menuToggle.addEventListener("click", function () {
        setMenuState(!navLinks.classList.contains("open"));
    });

    // Close the menu when a link is clicked
    navLinks.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            setMenuState(false);
        });
    });

    // Close the menu when clicking outside the navbar
    document.addEventListener("click", function (event) {
        if (!navbar.contains(event.target)) {
            setMenuState(false);
        }
    });

    // Close the menu with the Escape key
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            setMenuState(false);
        }
    });

    // Reset the menu when returning to a large screen
    window.addEventListener("resize", function () {
        if (window.innerWidth > 768) {
            setMenuState(false);
        }
    });
}


/* ==============================
   PASSWORD FIELDS
============================== */

function initializePasswordFields() {

    document.querySelectorAll('input[type="password"]').forEach(function (input) {

        const field = document.createElement("div");
        field.className = "password-field";

        const button = document.createElement("button");
        button.type = "button";
        button.className = "password-toggle";

        input.replaceWith(field);
        field.append(input, button);

        function setVisible(isVisible) {
            input.type = isVisible ? "text" : "password";
            button.setAttribute("aria-label", t(isVisible ? "common.hidePassword" : "common.showPassword"));
            button.innerHTML = `<i class="fa-solid ${isVisible ? "fa-eye-slash" : "fa-eye"}"></i>`;
        }

        button.addEventListener("click", function () {
            setVisible(input.type === "password");
        });

        // Spaces around a password are usually a copy mistake
        input.addEventListener("change", function () {
            if (input.value !== input.value.trim()) {
                input.value = input.value.trim();
                input.dispatchEvent(new Event("input"));
            }
        });

        setVisible(false);
    });
}


/* ==============================
   TEXT BOXES
   They grow with the text, until the max-height in the CSS
============================== */

function fitTextArea(textArea) {

    const border = textArea.offsetHeight - textArea.clientHeight;

    textArea.style.height = "auto";
    textArea.style.height = textArea.scrollHeight + border + "px";
}

function initializeTextArea(textArea) {

    textArea.addEventListener("input", function () {
        fitTextArea(textArea);
    });

    // Back to the first size after the form is cleared
    textArea.form?.addEventListener("reset", function () {
        textArea.style.height = "";
    });

    if (textArea.value) {
        fitTextArea(textArea);
    }
}


/* ==============================
   NEWSLETTER SUBSCRIPTION
============================== */


function initializeNewsletter() {
    const emailInput = document.getElementById("newsletter-email");
    const subscribeButton = document.getElementById("newsletter-subscribe");

    if (!emailInput || !subscribeButton) {
        return;
    }

    subscribeButton.addEventListener("click", async function () {
        const email = emailInput.value.trim();

        if (!email) {
            showNotification(
                t("newsletter.enterEmail"),
                t("newsletter.emailRequired")
            );

            emailInput.focus();
            return;
        }

        if (!emailInput.checkValidity()) {
            showNotification(
                t("newsletter.enterValidEmail"),
                t("newsletter.invalidEmail")
            );

            emailInput.focus();
            return;
        }

        // With the server
        if (SERVER_DATA) {

            subscribeButton.disabled = true;

            try {
                await sendToServer("POST", "subscribers", { email });

                showNotification(
                    t("newsletter.thankYou"),
                    t("newsletter.subscribed")
                );

                emailInput.value = "";
            } catch (error) {
                showNotification(error.message, t("newsletter.notSubscribed"), "error");
            } finally {
                subscribeButton.disabled = false;
            }

            return;
        }

        // Save the subscriber (demo: saved in this browser only)
        let subscribers = [];

        try {
            subscribers = JSON.parse(localStorage.getItem("faynexSubscribers") || "[]");
        } catch (error) {
            subscribers = [];
        }

        if (!Array.isArray(subscribers)) {
            subscribers = [];
        }

        const normalizedEmail = email.toLowerCase();

        if (subscribers.some(subscriber => subscriber.email === normalizedEmail)) {
            showNotification(
                t("newsletter.usedEmail"),
                t("newsletter.alreadySubscribed"),
                "error"
            );

            return;
        }

        subscribers.push({
            email: normalizedEmail,
            date: new Date().toISOString()
        });

        localStorage.setItem("faynexSubscribers", JSON.stringify(subscribers));

        showNotification(
            t("newsletter.thankYou"),
            t("newsletter.subscribed")
        );

        emailInput.value = "";
    });
}

document.addEventListener("DOMContentLoaded", function () {
    initializeNewsletter();
});


/* ==============================
   NAVBAR CART COUNT
============================== */

function updateCartCount() {

    const cartCountElements = document.querySelectorAll(".cart-count");

    const cart = getCart();

    const totalQuantity = cart.reduce((sum, product) => {
        return sum + (Number(product.quantity) || 0);
    }, 0);

    cartCountElements.forEach(element => {
        element.textContent = totalQuantity;
    });
}

document.addEventListener("DOMContentLoaded", updateCartCount);


/* ==============================
   7. USER ACCOUNT
============================== */

// With the server, accounts are saved in the database.
// In the demo, they are saved in this browser only.

// Get all registered users
function getUsers() {

    // Only the dashboard gets the customers
    if (SERVER_DATA) {
        return SERVER_DATA.users ?? [];
    }

    try {
        const users = JSON.parse(localStorage.getItem("faynexUsers") || "[]");
        return Array.isArray(users) ? users : [];
    } catch (error) {
        return [];
    }
}

// Save all registered users
function saveUsers(users) {
    localStorage.setItem("faynexUsers", JSON.stringify(users));
}

// Find a user by email (not case sensitive)
function findUserByEmail(email) {
    const searchEmail = String(email).trim().toLowerCase();

    return getUsers().find(function (user) {
        return user.email === searchEmail;
    });
}

// Get the logged in user
function getCurrentUser() {

    if (SERVER_DATA) {
        return SERVER_DATA.user;
    }
    try {
        return JSON.parse(localStorage.getItem("faynexCurrentUser") || "null");
    } catch (error) {
        return null;
    }
}

// Save the logged in user (without the password)
function setCurrentUser(user) {

    // The server already knows the user from the cookie
    if (SERVER_DATA) {
        SERVER_DATA.user = user;
        return;
    }
    const currentUser = {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        image: user.image,
        language: user.language,
        createdAt: user.createdAt
    };

    localStorage.setItem("faynexCurrentUser", JSON.stringify(currentUser));
}

// Log the user out
// The server gives these names to the first admin, and to the orders of a deleted account
const NAMES_FROM_SERVER = {
    "Store Admin": "admin.storeAdmin",
    "Deleted Customer": "admin.deletedCustomer"
};

function getFullName({ firstName = "", lastName = "" }) {
    const name = `${firstName} ${lastName}`.trim();

    return Object.hasOwn(NAMES_FROM_SERVER, name) ? t(NAMES_FROM_SERVER[name]) : name;
}

// The picture of an account, or the default one.
// From the pages and dashboard folders.
function getAccountImageSrc(user) {
    return user?.image || "../images/profile.png";
}

async function logoutUser() {

    if (SERVER_DATA) {
        await waitForSaves();
        await sendToServer("POST", "auth/logout");
        SERVER_DATA.user = null;
        return;
    }
    localStorage.removeItem("faynexCurrentUser");
}

// Get all saved orders
function getAllOrders() {

    if (SERVER_DATA) {
        return SERVER_DATA.orders;
    }
    try {
        const orders = JSON.parse(localStorage.getItem("faynexOrders") || "[]");

        return (Array.isArray(orders) ? orders : []).map(function (order) {
            return { ...order, products: (order.products || []).map(updateOldItem) };
        });
    } catch (error) {
        return [];
    }
}

// Get the orders of one user (by user id or email)
function getUserOrders(user) {
    if (!user) {
        return [];
    }

    return getAllOrders().filter(function (order) {
        const orderEmail = String(order.customer?.email || "").toLowerCase();

        return order.userId === user.id || orderEmail === user.email;
    });
}

// Turn a password into a SHA-256 hash, so it is not saved as plain text
async function hashPassword(password) {
    const data = new TextEncoder().encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(hashBuffer))
        .map(function (byte) {
            return byte.toString(16).padStart(2, "0");
        })
        .join("");
}

// Send the navbar account icon to Profile when logged in
function updateAccountLink() {
    if (!getCurrentUser()) {
        return;
    }

    const accountLinks = document.querySelectorAll(
        ".nav-icons .account-link"
    );

    accountLinks.forEach(function (link) {
        link.href = link.getAttribute("href").replace("login.html", "profile.html");
    });
}

document.addEventListener("DOMContentLoaded", updateAccountLink);

if (getCurrentUser()) {
    useAccountLanguage(getCurrentUser());
}


/* ==============================
   8. STORE SETTINGS
   Saved from the dashboard Settings page
============================== */

const DEFAULT_STORE_SETTINGS = {
    storeName: "FAYNEX",
    storeEmail: "info@faynex.com",
    storePhone: "+962 7XX XXX XXX",
    storeAddress: "Amman, Jordan",
    storeWebsite: "www.faynex.com"
};

function getStoreSettings() {

    if (SERVER_DATA) {
        return { ...DEFAULT_STORE_SETTINGS, ...SERVER_DATA.settings };
    }

    try {
        return {
            ...DEFAULT_STORE_SETTINGS,
            ...JSON.parse(localStorage.getItem("faynexSettings") || "{}")
        };
    } catch (error) {
        return { ...DEFAULT_STORE_SETTINGS };
    }
}

// The first address has a translation. The admin writes any other one.
function getStoreAddress() {

    const { storeAddress } = getStoreSettings();

    return storeAddress === DEFAULT_STORE_SETTINGS.storeAddress ? t("footer.address") : storeAddress;
}

// Show the saved contact details in the footer
function applyStoreSettings() {

    const settings = getStoreSettings();

    // Any element with data-store-setting="storeEmail" (e.g. the footer)
    document.querySelectorAll("[data-store-setting]").forEach(function (element) {

        const name = element.dataset.storeSetting;
        const value = name === "storeAddress" ? getStoreAddress() : settings[name];

        if (value) {
            element.textContent = value;
        }
    });
}

document.addEventListener("DOMContentLoaded", applyStoreSettings);


/* ==============================
   NAMES OF THE SAVED DATA
   Orders are saved in English, and every page
   shows them in its own language
============================== */

function getStatusText(status) {
    return t(`status.${status || "Pending"}`);
}

const PAYMENT_TEXTS = {
    "Credit / Debit Card": "checkout.creditDebitCard",
    "Cash on Delivery": "checkout.cashOnDelivery"
};

function getPaymentText(paymentMethod) {
    return t(PAYMENT_TEXTS[paymentMethod] ?? "common.notAvailable");
}

// One line, or "" without an address
function getAddressText({ streetAddress, apartment, governorate, zipCode, country }) {
    return [
        streetAddress,
        apartment,
        governorate && t(`governorate.${governorate}`),
        zipCode,
        country && t(`country.${country}`)
    ].filter(Boolean).join(t("common.comma"));
}


/* ==============================
   9. CURRENCY (Jordanian Dinar)
   One place for price formatting in the whole store
============================== */


// Jordan general sales tax (16%)
const STORE_TAX_PERCENT = 16;

// These two have the same steps as server/src/prices.js: whole numbers
// (1 JOD = 100), so the total on the page is exactly the total of the order

// Products and the cart have prices without tax. Every price
// a customer sees goes through here first.
function addTax(price) {
    return Math.round(Math.round(price * 100) * (100 + STORE_TAX_PERCENT) / 100) / 100;
}

// subtotal: the sum of the prices with tax
// discountPercent: the percent of the coupon, or 0
// pointsDiscount: the value of the points that the customer uses, in JOD
function getOrderTotals(subtotal, discountPercent, pointsDiscount = 0) {

    const subtotalCents = Math.round(subtotal * 100);
    const discountCents = Math.round(subtotalCents * discountPercent / 100);
    const shippingCents = 0;
    const priceCents = subtotalCents - discountCents - Math.round(pointsDiscount * 100);
    const withoutTaxCents = Math.round(priceCents * 100 / (100 + STORE_TAX_PERCENT));

    return {
        subtotal: subtotalCents / 100,
        discount: discountCents / 100,
        shipping: shippingCents / 100,
        // The part of the total that is tax
        tax: (priceCents - withoutTaxCents) / 100,
        total: (priceCents + shippingCents) / 100
    };
}

// formatCurrency(1099) -> "1,099.00 JOD"
// formatCurrency(1099, 0) -> "1,099 JOD"
function formatCurrency(value, decimals = 2) {

    const amount = Number(String(value ?? 0).replace(/[^0-9.-]/g, "")) || 0;

    const text = amount.toLocaleString(LANGUAGES[pageLanguage].locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });

    return `${text} ${t("common.currency")}`;
}


/* ==============================
   COUPONS
   The cart keeps { code, percent } as "faynexCoupon".
   The server checks the code again with the order.
============================== */

const DEFAULT_COUPONS = [{ code: "FAYNEX10", percent: 10, isActive: true }];

// The list for the dashboard. Customers never get it from the server.
function getStoreCoupons() {

    if (SERVER_DATA) {
        return SERVER_DATA.coupons ?? [];
    }

    try {
        const coupons = JSON.parse(localStorage.getItem("faynexCoupons"));
        return Array.isArray(coupons) ? coupons : DEFAULT_COUPONS;
    } catch {
        return DEFAULT_COUPONS;
    }
}

function getSavedCoupon() {
    try {
        const coupon = JSON.parse(localStorage.getItem("faynexCoupon"));
        return coupon?.code && Number.isInteger(coupon.percent) ? coupon : null;
    } catch {
        return null;
    }
}

function saveCoupon(coupon) {
    if (coupon) {
        localStorage.setItem("faynexCoupon", JSON.stringify(coupon));
    } else {
        localStorage.removeItem("faynexCoupon");
    }
}

// The same rule as countUses() on the server
function countCouponUses(coupon) {
    return getUserOrders(getCurrentUser()).filter(function (order) {
        return order.coupon === coupon.code &&
            order.status !== "Cancelled" &&
            order.orderDate >= (coupon.createdAt ?? "");
    }).length;
}

// Returns { code, percent }, or stops with an error
async function checkCoupon(code) {

    if (SERVER_DATA) {
        return (await sendToServer("POST", "coupons/check", { code })).coupon;
    }

    const coupon = getStoreCoupons().find(item => item.code === code && item.isActive);

    const limit = coupon?.usesPerCustomer;
    let message = "";

    if (!coupon) {
        message = t("coupon.notValid");
    } else if (limit && getCurrentUser() && countCouponUses(coupon) >= limit) {
        message = t("coupon.used", { count: limit });
    }

    if (message) {
        const error = new Error(message);
        error.code = "INVALID_COUPON";
        throw error;
    }

    return { code: coupon.code, percent: coupon.percent };
}

// The admin may have stopped the coupon after it was saved in the cart.
// Returns true if the coupon changed.
async function updateSavedCoupon() {

    const oldCoupon = getSavedCoupon();

    if (!oldCoupon) {
        return false;
    }

    try {
        const coupon = await checkCoupon(oldCoupon.code);
        saveCoupon(coupon);
        return coupon.percent !== oldCoupon.percent;
    } catch (error) {

        // Without internet, the coupon stays
        if (error.code !== "INVALID_COUPON") {
            return false;
        }

        saveCoupon(null);
        return true;
    }
}


/* ==============================
   10. SERVER REQUESTS
   Only used when the server is running (SERVER_DATA)
============================== */

// Sends a change to the API and returns its answer.
// Throws an error with a message that can be shown to the user.
async function sendToServer(method, path, data) {

    let response;
    let result;

    // An image is sent as it is, everything else as JSON
    const isImage = data instanceof Blob;

    try {
        response = await fetch("/api/" + path, {
            method,
            headers: {
                "Content-Type": isImage ? data.type : "application/json",
                // The language of the messages in the answer
                "Accept-Language": pageLanguage
            },
            // Finish sending even if the customer opens another page.
            // The browser allows this for small requests only.
            keepalive: !isImage,
            body: data && !isImage ? JSON.stringify(data) : data
        });

        // 204 = done, and there is nothing to send back
        result = response.status === 204 ? {} : await response.json();
    } catch {
        throw new Error(t("notice.noConnection"));
    }

    if (!response.ok) {
        const error = new Error(result.error.message);
        error.code = result.error.code;
        throw error;
    }

    return result;
}

// Runs a form task once at a time, and shows its error if it fails
async function runFormTask(form, errorTitle, task) {

    const submitButton = form.querySelector('[type="submit"]');

    // Already sending: ignore the second click
    if (submitButton.disabled) {
        return;
    }

    submitButton.disabled = true;

    try {
        await task();
    } catch (error) {
        showNotification(error.message, errorTitle, "error");
    } finally {
        submitButton.disabled = false;
    }
}


/* ==============================
   11. SAVE THE CART AND WISHLIST TO THE ACCOUNT
   Only the changed products are sent, so two open pages do
   not delete the products of each other. Each change is also
   kept in this tab until the server answers. If the customer
   opens another page too fast, that page sends it again.
============================== */

// The name of each list in the answer of the server
const ACCOUNT_LISTS = { cart: "items", wishlist: "products" };

// The same product with another color is another item
function getItemKey({ id, color, option }) {
    return JSON.stringify([id, color || "", option || ""]);
}

// Removed products have quantity 0. The wishlist has no quantities.
function getListChanges(oldList, newList) {

    const changes = {};

    oldList.forEach(function (item) {
        changes[getItemKey(item)] = { ...item, quantity: 0 };
    });

    newList.forEach(function (item) {
        const key = getItemKey(item);
        const oldItem = oldList.find(product => getItemKey(product) === key);
        const quantity = item.quantity ?? 1;

        if (oldItem && (oldItem.quantity ?? 1) === quantity) {
            delete changes[key];
        } else {
            changes[key] = { ...item, quantity };
        }
    });

    return changes;
}


/* Changes the Server Does Not Have Yet */

function getUnsavedChanges(listName) {

    const unsaved = JSON.parse(sessionStorage.getItem("faynexUnsaved-" + listName) || "null");

    // They can be from another customer who was logged in before
    return unsaved?.userId === SERVER_DATA.user?.id ? unsaved?.changes ?? {} : {};
}

function keepUnsavedChanges(listName, changes) {
    sessionStorage.setItem("faynexUnsaved-" + listName, JSON.stringify({
        userId: SERVER_DATA.user.id,
        changes
    }));
}

function addChangesToList(list, changes) {

    const newList = list
        .map(item => ({ ...item, ...changes[getItemKey(item)] }))
        .filter(item => item.quantity !== 0);

    const oldKeys = list.map(getItemKey);

    Object.entries(changes).forEach(function ([key, item]) {
        if (item.quantity > 0 && !oldKeys.includes(key)) {
            newList.push(item);
        }
    });

    return newList;
}


/* Send the Changes */

// They are sent one after another, so the last one wins
let lastSave = Promise.resolve();

function waitForSaves() {
    return lastSave;
}

function saveToAccount(listName, newList) {

    keepUnsavedChanges(listName, {
        ...getUnsavedChanges(listName),
        ...getListChanges(SERVER_DATA[listName], newList)
    });

    SERVER_DATA[listName] = newList;
    lastSave = lastSave.then(() => sendChanges(listName));
}

// The page must show the same products and prices as the order
function showNewList(listName, newList) {

    const getContent = list => JSON.stringify(list.map(function (item) {
        return [getItemKey(item), item.quantity, item.price];
    }));

    const isDifferent = getContent(SERVER_DATA[listName]) !== getContent(newList);

    SERVER_DATA[listName] = newList;

    if (listName === "cart" && isDifferent) {
        updateCartCount();
        document.dispatchEvent(new Event("faynex:cart-changed"));
    }
}

async function sendChanges(listName) {

    const sentChanges = getUnsavedChanges(listName);
    const fieldName = ACCOUNT_LISTS[listName];
    let result;

    // The change before this one already sent everything
    if (Object.keys(sentChanges).length === 0) {
        return;
    }

    try {
        // The server knows the names and prices
        const items = Object.values(sentChanges).map(function ({ id, color, option, quantity }) {
            return { id, color, option, quantity };
        });

        result = await sendToServer("PATCH", listName, { [fieldName]: items });
    } catch (error) {

        showNotification(error.message, t("notice.notSaved"), "error");

        // No connection: keep the changes, the next page tries again
        if (!error.code) {
            return;
        }

        // Refused: show what is really saved
        result = await sendToServer("GET", listName).catch(() => null);
    }

    // Keep only what the customer changed while sending
    const newChanges = Object.fromEntries(
        Object.entries(getUnsavedChanges(listName)).filter(function ([key, item]) {
            return item.quantity !== sentChanges[key]?.quantity;
        })
    );

    keepUnsavedChanges(listName, newChanges);

    // The answer also has the changes from other pages and devices
    if (result) {
        showNewList(listName, addChangesToList(result[fieldName], newChanges));
    }
}

// Run now, before the page shows the cart
if (SERVER_DATA?.user) {
    Object.keys(ACCOUNT_LISTS).forEach(function (listName) {
        SERVER_DATA[listName] = addChangesToList(SERVER_DATA[listName], getUnsavedChanges(listName));
        lastSave = lastSave.then(() => sendChanges(listName));
    });
}


/* Guest Cart */

// After login: add the guest cart to the account
async function moveGuestCartToAccount() {

    const guestCart = getSavedCart();

    if (guestCart.length > 0) {
        await sendToServer("POST", "cart/merge", {
            items: guestCart.map(({ id, color, option, quantity }) => ({ id, color, option, quantity }))
        });
    }

    localStorage.removeItem("faynexCart");
}


/* ==============================
   12. IMAGES
   The browser makes every image smaller before saving it.
   The server saves it as a file, and the demo as text (data URL).
============================== */

function resizeImage(file, maxSize = 600) {

    return new Promise(function (resolve, reject) {

        const reader = new FileReader();

        reader.onload = function () {

            const image = new Image();

            image.onload = function () {

                const scale = Math.min(1, maxSize / Math.max(image.width, image.height));

                const canvas = document.createElement("canvas");
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);

                const context = canvas.getContext("2d");

                // White background for transparent images
                context.fillStyle = "#FFFFFF";
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(image, 0, 0, canvas.width, canvas.height);

                resolve(canvas.toDataURL("image/jpeg", 0.8));
            };

            image.onerror = reject;
            image.src = reader.result;
        };

        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}


// Turns the data URL into a file, to send it to the server
function createImageFile(imageData) {

    const bytes = Uint8Array.from(atob(imageData.split(",")[1]), function (character) {
        return character.charCodeAt(0);
    });

    return new Blob([bytes], { type: "image/jpeg" });
}
