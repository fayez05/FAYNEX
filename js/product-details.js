
/* ==================================================
   FAYNEX - PRODUCT DETAILS JAVASCRIPT
   Uses the products list from products.js
================================================== */


/* ==================================================
   1. LOAD PRODUCT
================================================== */

const IMAGES_PATH = "../images/";

const productParams = new URLSearchParams(window.location.search);
const productId = productParams.get("id");

// No id in the link: show the first product (old links still work)
const currentProduct = productId
    ? getProductById(productId)
    : getVisibleProducts()[0];

// The color and options that the customer chose (products.js)
let selectedVariant = currentProduct && getFirstVariant(currentProduct);


/* ==================================================
   2. SHOW PRODUCT DETAILS
================================================== */

function renderProductDetails(product) {

    document.title = t("product.pageTitleWithName", { name: getItemName(product) });

    // Breadcrumb
    document.getElementById("breadcrumb-product").textContent = getItemName(product);

    // Main image
    const mainImage = document.querySelector(".main-image img");
    mainImage.src = getProductImageSrc(product, IMAGES_PATH);
    mainImage.alt = getItemName(product);

    // Name, rating, price and description
    document.querySelector(".product-right h1").textContent = getItemName(product);

    renderRatingSummary(document.querySelector(".product-right .product-rating"), product.id);

    document.querySelector(".product-right .description").textContent =
        getItemDescription(product);

    // Features
    const features = document.querySelector(".product-features");
    features.innerHTML = "";

    getItemFeatures(product).forEach(function (feature) {
        const featureText = document.createElement("p");
        featureText.textContent = "✔ " + feature;
        features.appendChild(featureText);
    });

    features.hidden = product.features.length === 0;

    renderSpecifications(product);

    renderModels(product);
    renderColorOptions(product);
    renderOtherOptions(product);
    showSelectedVariant();

    // An admin only looks at the page, and cannot buy
    if (getCurrentUser()?.isAdmin) {
        document.querySelector(".quantity-box").hidden = true;
        document.querySelector(".product-actions").hidden = true;
    }
}


// Every model is another product, so its button is a link to it
function renderModels(product) {

    const models = getProductModels(product);

    document.getElementById("model-option").hidden = models.length === 0;

    document.getElementById("models").replaceChildren(...models.map(function (model) {

        const link = document.createElement("a");

        link.href = "product-details.html?id=" + encodeURIComponent(model.id);
        link.textContent = getModelName(model);
        showIfInStock(link, model.stock > 0);

        if (model.id === product.id) {
            link.className += " selected";
            link.setAttribute("aria-current", "true");
        }

        return link;
    }));
}


// Colors (hidden when the product has no colors)
function renderColorOptions(product) {

    const colorOption = document.getElementById("color-option");
    const colorContainer = colorOption.querySelector(".color-images");

    colorContainer.innerHTML = "";

    if (product.colors.length === 0) {
        colorOption.hidden = true;
        return;
    }

    colorOption.hidden = false;

    const colorNames = getOptionGroups(product)[0].values;

    product.colors.filter(color => colorNames.includes(color.name)).forEach(function (color) {

        const colorImage = document.createElement("img");

        colorImage.src = getProductImageSrc(color, IMAGES_PATH);
        colorImage.alt = translateWord(product, color.name);
        colorImage.dataset.color = color.name;
        colorImage.dataset.image = color.image;
        colorImage.tabIndex = 0;
        colorImage.setAttribute("role", "button");
        colorImage.setAttribute("aria-label", t("product.selectColor", { color: translateWord(product, color.name) }));
        colorContainer.appendChild(colorImage);
    });
}


function renderSpecifications(product) {

    const { specifications } = product;


    document.getElementById("product-specifications").hidden = specifications.length === 0;

    document.getElementById("specifications-body").replaceChildren(...specifications.map(function ({ name, value }) {

        const row = document.createElement("tr");
        const title = document.createElement("th");

        title.scope = "row";
        title.textContent = translateWord(product, name);
        row.append(title);
        row.insertCell().textContent = translateWord(product, value);

        return row;
    }));
}

// A title and buttons for each option
function renderOtherOptions(product) {

    const groups = getOptionGroups(product).filter(group => group.position > 0);

    document.getElementById("other-options").replaceChildren(...groups.map(function ({ name, position, values }) {

        const option = document.createElement("div");
        option.className = "option";

        const title = document.createElement("h3");
        title.textContent = translateWord(product, name);

        const buttons = document.createElement("div");
        buttons.className = "option-buttons";

        values.forEach(function (value) {
            const button = document.createElement("button");
            button.type = "button";
            button.dataset.position = position;
            button.dataset.value = value;
            button.textContent = translateWord(product, value);
            buttons.appendChild(button);
        });

        option.append(title, buttons);

        return option;
    }));
}


// Product not found
function renderProductNotFound() {

    document.title = t("product.notFoundPageTitle");

    document.getElementById("breadcrumb-product").textContent = t("product.notFoundShort");

    const detailsSection = document.querySelector(".product-details");

    detailsSection.innerHTML = `
        <div class="product-not-found">
            <i class="fa-solid fa-box-open"></i>
            <h1>${t("product.notFound")}</h1>
            <p>${t("product.notFoundHint")}</p>
            <a href="shop.html">${t("product.backToShop")}</a>
        </div>
    `;

    document.querySelector(".related-products").hidden = true;
}


/* ==================================================
   3. RELATED PRODUCTS
================================================== */

function renderRelatedProducts(product) {

    const relatedContainer = document.getElementById("related-container");

    relatedContainer.innerHTML = "";

    getRelatedProducts(product).forEach(function (relatedProduct) {

        const card = document.createElement("a");
        card.className = "related-card";
        card.href = "product-details.html?id=" + relatedProduct.id;

        const image = document.createElement("img");
        image.src = getProductImageSrc(relatedProduct, IMAGES_PATH);
        image.alt = getItemName(relatedProduct);

        const name = document.createElement("h3");
        name.textContent = getItemName(relatedProduct);

        const price = document.createElement("p");
        price.textContent = formatCurrency(addTax(relatedProduct.price));

        card.append(image, name, price);
        relatedContainer.appendChild(card);
    });
}


/* ==================================================
   4. COLOR AND OPTIONS SELECTION
================================================== */

function initializeOptionsSelection() {

    function chooseValue(position, value) {

        const oldColor = selectedVariant.color;

        selectedVariant = changeVariant(currentProduct, selectedVariant, position, value);

        // Another option can also need another color
        if (position === 0 || selectedVariant.color !== oldColor) {
            showColorImage(selectedVariant.color);
        }

        showSelectedVariant();
    }

    document.querySelectorAll(".color-images img").forEach(function (image) {

        // Mouse click
        image.addEventListener("click", () => chooseValue(0, image.dataset.color));

        // Keyboard support
        image.addEventListener("keydown", function (event) {

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                chooseValue(0, image.dataset.color);
            }

        });

    });

    document.querySelectorAll(".option-buttons button").forEach(function (button) {
        button.addEventListener("click", () => chooseValue(Number(button.dataset.position), button.dataset.value));
    });
}

function showColorImage(colorName) {

    const mainImage = document.querySelector(".main-image img");
    const color = currentProduct.colors.find(item => item.name === colorName);

    mainImage.src = getProductImageSrc(color, IMAGES_PATH);
    mainImage.alt = getItemName(currentProduct) + " - " + translateWord(currentProduct, colorName);
}


/* ==================================================
   5. SELECTED VARIANT
   Its price, offer, stock, and buttons
================================================== */

const addCartButton = document.querySelector(".add-cart-btn");
const buyNowButton = document.querySelector(".buy-btn");
const addCartContent = addCartButton.innerHTML;

function showSelectedButton(button, position, value) {

    const isSelected = getVariantValues(selectedVariant)[position] === value;

    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
    showIfInStock(button, isValueInStock(currentProduct, selectedVariant, position, value));
}

function showSelectedVariant() {

    document.querySelectorAll(".color-images img").forEach(function (image) {
        showSelectedButton(image, 0, image.dataset.color);
    });

    document.querySelectorAll(".option-buttons button").forEach(function (button) {
        showSelectedButton(button, Number(button.dataset.position), button.dataset.value);
    });


    /* Price and Offer */

    const { price, originalPrice, stock } = selectedVariant;

    document.querySelector(".product-right .price").textContent = formatCurrency(addTax(price));

    const offer = document.getElementById("product-offer");

    offer.hidden = !hasOffer(currentProduct);

    if (!offer.hidden) {
        offer.querySelector(".old-price").textContent = formatCurrency(addTax(originalPrice));
        document.getElementById("offer-saving").textContent =
            t("product.save", { price: formatCurrency(addTax(originalPrice) - addTax(price)) });
    }


    /* Stock */

    const lowStock = document.getElementById("low-stock");

    lowStock.textContent = getLowStockText(selectedVariant);
    lowStock.hidden = !lowStock.textContent;

    const isOutOfStock = Number(stock) <= 0;

    addCartButton.disabled = isOutOfStock;
    buyNowButton.disabled = isOutOfStock;

    if (isOutOfStock) {
        addCartButton.textContent = t("product.outOfStock");
    } else {
        addCartButton.innerHTML = addCartContent;
    }
}


/* ==================================================
   6. QUANTITY CONTROLS
================================================== */

const quantityInput = document.querySelector(".quantity-input");
const decreaseButton = document.querySelector(".decrease-quantity");
const increaseButton = document.querySelector(".increase-quantity");

function initializeQuantityControls() {

    if (!quantityInput || !decreaseButton || !increaseButton) {
        return;
    }

    quantityInput.max = MAX_PIECES;

    decreaseButton.addEventListener("click", function () {

        let quantity = parseInt(quantityInput.value, 10);

        if (isNaN(quantity) || quantity < 1) {
            quantity = 1;
        }

        quantityInput.value = Math.max(1, quantity - 1);

    });

    increaseButton.addEventListener("click", function () {

        let quantity = parseInt(quantityInput.value, 10);

        if (isNaN(quantity) || quantity < 1) {
            quantity = 1;
        }

        quantityInput.value = Math.min(MAX_PIECES, quantity + 1);

    });

    quantityInput.addEventListener("change", function () {

        let quantity = Number(quantityInput.value);

        if (!Number.isInteger(quantity) || quantity < 1) {
            quantity = 1;
        }

        quantityInput.value = Math.min(MAX_PIECES, quantity);

    });
}


/* ==================================================
   7. ADD TO CART
   Uses shared functions from main.js
================================================== */

// Returns true when the product was added.
// Buy Now does not add the quantity again if the product is already in the cart.
function addCurrentProductToCart(isBuyNow = false) {

    const quantity = Number(quantityInput?.value);

    if (!Number.isInteger(quantity) || quantity < 1) {

        showNotification(
            t("product.checkQuantity"),
            t("product.invalidQuantity"),
            "error"
        );

        return false;
    }

    // Get the existing shared cart
    const cart = getCart();

    addItemToCart(cart, currentProduct, selectedVariant, function (savedQuantity) {
        return isBuyNow ? Math.max(savedQuantity, quantity) : savedQuantity + quantity;
    });

    if (!canSaveCart(cart, currentProduct, selectedVariant)) {
        return false;
    }

    // Save using the shared cart function
    saveCart(cart);

    return true;
}


if (addCartButton) {

    addCartButton.addEventListener("click", function () {
        // Open the cart only if the product was added
        if (addCurrentProductToCart()) {
            openPageAfterAdding(getCart, currentProduct.id, "pages/cart.html");
        }
    });

}


/* ==================================================
   8. BUY NOW
================================================== */

if (buyNowButton) {

    buyNowButton.addEventListener("click", function () {

        // Go to checkout only if the product was added
        if (addCurrentProductToCart(true)) {
            window.location.assign("checkout.html");
        }

    });

}


/* ==================================================
   9. PRODUCT REVIEWS
   Uses review functions from products.js
================================================== */

let selectedReviewRating = 0;


// Rating summary and the list of reviews
function renderReviews() {

    const summary = getProductRatingSummary(currentProduct.id);
    const reviews = getProductReviews(currentProduct.id);
    const currentUser = getCurrentUser();

    document.getElementById("reviews-average").textContent = summary.average.toFixed(1);
    document.getElementById("reviews-stars").textContent = getStarsText(summary.average);
    document.getElementById("reviews-count").textContent = summary.count
        ? t("review.basedOn", { count: summary.count })
        : t("review.beTheFirst");

    // Stars next to the product name
    renderRatingSummary(document.querySelector(".product-right .product-rating"), currentProduct.id);

    const reviewsList = document.getElementById("reviews-list");
    reviewsList.innerHTML = "";

    reviews.forEach(function (review) {

        const item = document.createElement("article");
        item.className = "review-item";

        const header = document.createElement("div");
        header.className = "review-header";

        const name = document.createElement("strong");
        name.textContent = review.userName;

        const stars = document.createElement("span");
        stars.className = "stars";
        stars.textContent = getStarsText(review.rating);

        header.append(name, stars);

        // Customer bought this product
        if (review.verified) {
            const badge = document.createElement("span");
            badge.className = "verified-badge";
            badge.textContent = t("review.verified");
            header.appendChild(badge);
        }

        const date = document.createElement("small");
        date.textContent = formatDate(review.date, {
            day: "2-digit", month: "short", year: "numeric"
        });

        item.append(header, date);

        // The comment is optional
        if (review.comment) {
            const comment = document.createElement("p");
            comment.textContent = review.comment;
            item.appendChild(comment);
        }

        if (currentUser && review.userId === currentUser.id) {
            item.classList.add("my-review");
        }

        reviewsList.appendChild(item);
    });
}


// Show the form for customers who bought the product, a message for others
function renderReviewForm() {

    const currentUser = getCurrentUser();
    const reviewForm = document.getElementById("review-form");

    document.getElementById("review-login-note").hidden = Boolean(currentUser);

    // One review per customer: edit it if it already exists
    const myReview = currentUser && getAllReviews().find(function (review) {
        return review.productId === currentProduct.id && review.userId === currentUser.id;
    });

    // An old review can always be deleted
    const canReview = Boolean(currentUser) && (hasCustomerBoughtProduct(currentUser) || Boolean(myReview));

    reviewForm.hidden = !canReview;
    document.getElementById("review-buyers-note").hidden =
        !currentUser || currentUser.isAdmin === true || canReview;

    if (!canReview) {
        return;
    }

    document.getElementById("review-form-title").textContent = t(myReview ? "review.edit" : "product.writeAReview");
    document.getElementById("review-submit-btn").textContent = t(myReview ? "review.update" : "product.submitReview");
    document.getElementById("review-delete-btn").hidden = !myReview;

    const commentInput = document.getElementById("review-comment");

    commentInput.value = myReview ? myReview.comment : "";
    fitTextArea(commentInput);

    setReviewRating(myReview ? myReview.rating : 0);
}


// Color the stars of the rating input
function setReviewRating(rating) {

    selectedReviewRating = rating;

    document.querySelectorAll("#star-input button").forEach(function (button) {
        const value = Number(button.dataset.value);

        button.classList.toggle("active", value <= rating);
        button.setAttribute("aria-checked", String(value === rating));
    });
}


// Did this customer order this product, and did it arrive?
function hasCustomerBoughtProduct(user) {
    return getUserOrders(user).some(function (order) {
        return getOrderStatusName(order) === "delivered" && (order.products || []).some(function (item) {
            return item.id === currentProduct.id || item.name === currentProduct.name;
        });
    });
}

function getOrderStatusName(order) {
    return String(order.status || "pending").toLowerCase();
}


// Save the new list, then show it. The server sends its own list back.
async function saveReviews(reviews, method, review) {

    if (SERVER_DATA) {
        const result = await sendToServer(method, `products/${currentProduct.id}/review`, review);

        setServerReviews(currentProduct.id, result.reviews);
    } else {
        saveAllReviews(reviews);
    }

    renderReviews();
    renderReviewForm();
}

// The stars show at once, and the reviews when they arrive
async function showReviews() {

    renderReviews();

    if (SERVER_DATA) {
        try {
            await loadServerReviews(currentProduct.id);
        } catch {
            document.getElementById("reviews-list").textContent = t("review.notLoaded");
            return;
        }

        renderReviews();
    }

    renderReviewForm();
}

function initializeReviews() {

    const reviewForm = document.getElementById("review-form");

    document.querySelectorAll("#star-input button").forEach(function (button) {
        button.addEventListener("click", function () {
            setReviewRating(Number(button.dataset.value));
        });
    });

    // Save review
    reviewForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const currentUser = getCurrentUser();
        const commentInput = document.getElementById("review-comment");
        const comment = commentInput.value.trim();

        if (!currentUser) {
            return;
        }

        if (!selectedReviewRating) {
            showNotification(t("review.chooseRating"), t("review.ratingRequired"), "error");
            return;
        }

        if (!hasCustomerBoughtProduct(currentUser)) {
            showNotification(t("product.onlyCustomersWhoBoughtThis"), t("review.notSaved"), "error");
            return;
        }

        const reviews = getAllReviews().filter(function (review) {
            return !(review.productId === currentProduct.id && review.userId === currentUser.id);
        });

        const isUpdate = reviews.length < getAllReviews().length;

        reviews.push({
            id: "REV-" + Date.now(),
            productId: currentProduct.id,
            userId: currentUser.id,
            userName: `${currentUser.firstName} ${currentUser.lastName}`,
            rating: selectedReviewRating,
            comment,
            verified: true,
            date: new Date().toISOString()
        });

        runFormTask(reviewForm, t("review.notSaved"), async function () {

            await saveReviews(reviews, "PUT", { rating: selectedReviewRating, comment });

            showNotification(
                t(isUpdate ? "review.updated" : "review.thankYou"),
                t(isUpdate ? "review.updatedTitle" : "review.addedTitle")
            );
        });
    });

    // Delete my review
    document.getElementById("review-delete-btn").addEventListener("click", function () {

        const currentUser = getCurrentUser();

        if (!currentUser) {
            return;
        }

        const reviews = getAllReviews().filter(function (review) {
            return !(review.productId === currentProduct.id && review.userId === currentUser.id);
        });

        runFormTask(reviewForm, t("review.notDeleted"), async function () {
            await saveReviews(reviews, "DELETE");
            showNotification(t("review.deleted"), t("review.deletedTitle"));
        });
    });
}


/* ==================================================
   10. INITIALIZE PRODUCT PAGE
================================================== */

if (currentProduct) {

    renderProductDetails(currentProduct);
    renderRelatedProducts(currentProduct);

    initializeOptionsSelection();
    initializeQuantityControls();

    initializeReviews();
    showReviews();

} else {

    renderProductNotFound();

    const reviewsSection = document.getElementById("product-reviews");

    if (reviewsSection) {
        reviewsSection.hidden = true;
    }

}
