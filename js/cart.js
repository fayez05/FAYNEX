
/* ==============================
   1. CART ELEMENTS
============================== */

const cartItemsBody = document.getElementById("cart-items-body");

const subtotalElement = document.getElementById("cart-subtotal");
const shippingElement = document.getElementById("cart-shipping");
const taxElement = document.getElementById("cart-tax");
const totalElement = document.getElementById("cart-total");
const pointsElement = document.getElementById("cart-points");


/* ==============================
   2. COUPON ELEMENTS
============================== */

// { code, percent }, or null
let appliedCoupon = getSavedCoupon();

const couponInput = document.getElementById("coupon-code");
const applyCouponButton = document.getElementById("apply-coupon");
const couponMessage = document.getElementById("coupon-message");
const discountRow = document.getElementById("discount-row");
const discountElement = document.getElementById("cart-discount");


/* ==============================
   3. CHECKOUT BUTTON
============================== */

const checkoutButton = document.getElementById("checkout-btn");


function updateCheckoutButton() {

    if (!checkoutButton) {
        return;
    }

    const cart = getCart();
    const isEmpty = cart.length === 0;

    checkoutButton.classList.toggle("disabled", isEmpty);

    checkoutButton.setAttribute(
        "aria-disabled",
        String(isEmpty)
    );

    if (isEmpty) {
        checkoutButton.removeAttribute("href");
    } else {
        checkoutButton.setAttribute("href", "checkout.html");
    }

}


/* ==============================
   4. PRICE HELPERS
============================== */

// The cart has the price without tax, and the page shows it with tax
function getPriceValue(price) {

    return addTax(Number(
        String(price).replace(/[^0-9.-]/g, "")
    ) || 0);

}


function formatPrice(price) {

    // Shared JOD format from main.js
    return formatCurrency(price);

}


// Most this row can have because of MAX_PIECES (main.js)
function getMostPieces(cart, index) {

    const item = cart[index];
    const otherRows = cart.filter((other, position) => position !== index);

    return Math.max(1, MAX_PIECES - countPieces(otherRows, item.name));
}

function getStock(item) {

    const product = getStoreProducts().find(
        p => p.id === item.id || p.name === item.name
    );

    if (!product) {
        return Infinity;
    }

    return Number(findVariant(product, item)?.stock) || 0;

}

// Most this row can have because of the stock of the chosen variant
function getMostInStock(cart, index) {
    return Math.max(1, getStock(cart[index]));
}

function getMaxQuantity(cart, index) {
    return Math.min(getMostPieces(cart, index), getMostInStock(cart, index));
}


/* ==============================
   5. DISPLAY CART PRODUCTS
============================== */

function renderCart() {

    if (!cartItemsBody) {
        return;
    }

    const cart = getCart();

    // Update checkout button immediately
    updateCheckoutButton();

    cartItemsBody.innerHTML = "";


    /* Empty Cart */

    if (cart.length === 0) {

        cartItemsBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-cart">

                    <div class="empty-cart-content">

                        <i class="fa-solid fa-cart-shopping"></i>

                        <h3>${t("cart.isEmpty")}</h3>

                        <p>${t("cart.isEmptyHint")}</p>

                        <a href="shop.html" class="continue-btn">
                            ${t("common.continueShopping")}
                        </a>

                    </div>

                </td>
            </tr>
        `;

        updateCartSummary(0);

        return;
    }


    /* Display Products */

    cart.forEach((product, index) => {

        const price = getPriceValue(product.price);

        const quantity = Math.max(
            1,
            Math.floor(Number(product.quantity) || 1)
        );

        const maxQuantity = getMaxQuantity(cart, index);

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <div class="cart-product">

                    <img
                        src=""
                        alt=""
                        class="cart-product-image"
                    >

                    <div class="cart-product-info">

                        <h3></h3>

                        <!-- Color and options -->
                        <div class="product-choice"></div>

                    </div>

                </div>
            </td>

            <td class="cart-price">${formatPrice(price)}</td>

            <td>
                <div class="cart-quantity-box">

                    <button
                        type="button"
                        class="quantity-btn"
                        data-index="${index}"
                        data-change="-1"
                        aria-label="${t("product.decreaseQuantity")}"
                        ${quantity <= 1 ? "disabled" : ""}
                    >
                        <i class="fa-solid fa-minus"></i>
                    </button>

                    <input
                        type="number"
                        class="cart-quantity"
                        data-index="${index}"
                        value="${quantity}"
                        min="1"
                        max="${maxQuantity}"
                        step="1"
                        aria-label="${t("cart.productQuantity")}"
                    >

                    <button
                        type="button"
                        class="quantity-btn"
                        data-index="${index}"
                        data-change="1"
                        aria-label="${t("product.increaseQuantity")}"
                    >
                        <i class="fa-solid fa-plus"></i>
                    </button>

                </div>
            </td>

            <td class="cart-row-total">${formatPrice(price * quantity)}</td>

            <td class="cart-remove">
                <button
                    type="button"
                    class="remove-btn"
                    data-index="${index}"
                    aria-label="${t("cart.removeProduct")}"
                >
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;


        const productImage = row.querySelector(
            ".cart-product-image"
        );

        productImage.src = getSavedImageSrc(product.image);
        productImage.alt = getItemName(product);


        row.querySelector(
            ".cart-product-info h3"
        ).textContent = getItemName(product);


        const choice = row.querySelector(".product-choice");

        getOptionLines(product).forEach(function (line) {
            const text = document.createElement("p");
            text.textContent = line;
            choice.appendChild(text);
        });

        // Sold after the customer added it
        if (getStock(product) <= 0) {
            const text = document.createElement("p");
            text.className = "cart-out-of-stock";
            text.textContent = t("product.outOfStock");
            choice.appendChild(text);
        }


        cartItemsBody.appendChild(row);

    });


    /* Calculate Subtotal */

    const subtotal = cart.reduce((sum, product) => {

        const price = getPriceValue(product.price);

        const quantity = Math.max(
            1,
            Math.floor(Number(product.quantity) || 1)
        );

        return sum + price * quantity;

    }, 0);


    updateCartSummary(subtotal);

}


/* ==============================
   6. UPDATE ORDER SUMMARY
============================== */

function updateCartSummary(subtotal) {

    const { discount, shipping, tax, total } = getOrderTotals(subtotal, appliedCoupon?.percent ?? 0);


    if (subtotalElement) {
        subtotalElement.textContent = formatPrice(subtotal);
    }


    if (shippingElement) {

        shippingElement.textContent =
            shipping === 0
                ? t("common.free")
                : formatPrice(shipping);

    }


    if (taxElement) {
        taxElement.textContent = formatPrice(tax);
    }


    if (totalElement) {
        totalElement.textContent = formatPrice(total);
    }


    if (pointsElement) {
        showComingPoints(pointsElement, total);
    }


    if (discountRow && discountElement) {

        discountRow.hidden = discount === 0;

        discountElement.textContent =
            formatPrice(-discount);

    }

}


/* ==============================
   7. CHANGE PRODUCT QUANTITY
============================== */

function setCartQuantity(index, newQuantity) {

    const cart = getCart();

    if (!cart[index]) {
        return;
    }


    let quantity = Math.max(
        1,
        Math.floor(Number(newQuantity) || 1)
    );


    // Don't allow more than the stock, or more than the limit of an order
    const maxQuantity = getMaxQuantity(cart, index);

    if (quantity > maxQuantity) {

        quantity = maxQuantity;

        if (maxQuantity < getMostInStock(cart, index)) {
            showTooManyPieces(cart[index]);
        } else {
            showNotEnoughStock(cart[index], maxQuantity);
        }

    }


    cart[index].quantity = quantity;

    saveCart(cart);

    renderCart();

}


if (cartItemsBody) {

    /* Typing a Number */

    cartItemsBody.addEventListener("change", function (event) {

        if (!event.target.classList.contains("cart-quantity")) {
            return;
        }

        setCartQuantity(
            Number(event.target.dataset.index),
            event.target.value
        );

    });


    /* Minus and Plus Buttons */

    // Keep the focus in the number field, so a number that was just
    // typed is not saved (and the row redrawn) before the click
    cartItemsBody.addEventListener("mousedown", function (event) {

        if (event.target.closest(".quantity-btn")) {
            event.preventDefault();
        }

    });

    cartItemsBody.addEventListener("click", function (event) {

        const quantityButton = event.target.closest(".quantity-btn");

        if (!quantityButton) {
            return;
        }

        const { index, change } = quantityButton.dataset;

        const quantityField = quantityButton.parentElement
            .querySelector(".cart-quantity");

        const usedKeyboard = document.activeElement === quantityButton;

        // Write the new number in the field first: redrawing the rows makes
        // the browser save what is in it
        quantityField.value = Math.max(
            1,
            (Number(quantityField.value) || 1) + Number(change)
        );

        setCartQuantity(Number(index), quantityField.value);

        // The rows were redrawn: return keyboard users to the same button
        if (usedKeyboard) {
            cartItemsBody.querySelector(
                `.quantity-btn[data-index="${index}"][data-change="${change}"]`
            )?.focus();
        }

    });


    /* ==============================
       8. REMOVE PRODUCT
    ============================== */

    cartItemsBody.addEventListener("click", function (event) {

        const removeButton = event.target.closest(".remove-btn");

        if (!removeButton) {
            return;
        }


        const index = Number(removeButton.dataset.index);

        const cart = getCart();

        if (!cart[index]) {
            return;
        }


        cart.splice(index, 1);

        saveCart(cart);

        renderCart();


        if (typeof showNotification === "function") {

            showNotification(
                t("cart.productRemoved")
            );

        }

    });

}


/* ==============================
   9. APPLY COUPON
============================== */

function showCouponMessage(message, isCorrect) {
    couponMessage.textContent = message;
    couponMessage.style.color = isCorrect ? "#16A34A" : "#DC2626";
}

function showAppliedCoupon() {
    couponInput.value = appliedCoupon.code;
    showCouponMessage(t("coupon.applied", { percent: appliedCoupon.percent }), true);
}

async function applyCoupon() {

    const code = couponInput.value.trim().toUpperCase();

    if (!code) {
        showCouponMessage(t("coupon.enterCode"), false);
        return;
    }

    applyCouponButton.disabled = true;

    try {
        appliedCoupon = await checkCoupon(code);
        showAppliedCoupon();
    } catch (error) {
        appliedCoupon = null;
        showCouponMessage(error.message, false);
    } finally {
        applyCouponButton.disabled = false;
    }

    saveCoupon(appliedCoupon);
    renderCart();
}

applyCouponButton.addEventListener("click", applyCoupon);

couponInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        applyCoupon();
    }
});


/* ==============================
   10. RESTORE SAVED COUPON
============================== */

if (appliedCoupon) {
    showAppliedCoupon();
}

// The admin may have stopped it
updateSavedCoupon().then(function (isChanged) {

    if (!isChanged) {
        return;
    }

    appliedCoupon = getSavedCoupon();

    if (appliedCoupon) {
        showAppliedCoupon();
    } else {
        showCouponMessage(t("coupon.notValidAnymore"), false);
    }

    renderCart();
});


/* ==============================
   11. CLEAR COUPON
============================== */

const clearCouponButton = document.getElementById("clear-coupon");


if (clearCouponButton) {

    clearCouponButton.addEventListener("click", function () {

        appliedCoupon = null;

        saveCoupon(null);


        if (couponInput) {
            couponInput.value = "";
        }


        if (couponMessage) {
            couponMessage.textContent = "";
        }


        renderCart();

    });

}


/* ==============================
   12. INITIALIZE CART
============================== */

// The stock can get smaller after the customer added the product
function reduceOldQuantities() {

    const cart = getCart();
    const index = cart.findIndex((item, index) => item.quantity > getMaxQuantity(cart, index));

    if (index !== -1) {
        // Shows why, and saves. One message for every product.
        setCartQuantity(index, cart[index].quantity);
        reduceOldQuantities();
    }
}

if (cartItemsBody) {
    reduceOldQuantities();
}

renderCart();

// Products from another page or device arrived (main.js)
document.addEventListener("faynex:cart-changed", renderCart);
