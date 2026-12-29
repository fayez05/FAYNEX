/* ==================================================
   FAYNEX - ADMIN OFFERS
   Discounts on chosen products, and coupons.
   Saved in the database, or in localStorage
   ("faynexProducts" and "faynexCoupons") in the demo.
================================================== */


/* ==============================
   1. OFFERS ELEMENTS & STATE
============================== */

const offersSearch = document.getElementById("offers-search");
const offersBody = document.getElementById("offers-body");
const offerForm = document.getElementById("offer-form");
const offerDiscount = document.getElementById("offer-discount");
const offerSelectAll = document.getElementById("offer-select-all");

const couponForm = document.getElementById("coupon-form");
const couponsBody = document.getElementById("coupons-body");

// Ids of the chosen products. They stay chosen while searching.
const selectedProducts = new Set();


/* ==============================
   2. PRODUCTS TABLE
============================== */

function getFilteredOffers() {

    return getStoreProducts().filter(product => hasNameLike(product, offersSearch.value));
}

function renderOffersTable() {

    const products = getFilteredOffers();
    const count = selectedProducts.size;

    document.getElementById("offer-submit-text").textContent =
        count ? t("adminOffers.startOfferOn", { count }) : t("adminOffers.startOffer");

    offerSelectAll.checked =
        products.length > 0 && products.every(product => selectedProducts.has(product.id));

    if (products.length === 0) {
        renderEmptyRow(offersBody, 6, t("admin.noProducts"));
        return;
    }

    offersBody.innerHTML = products.map(function (product) {

        const id = escapeAdminHTML(product.id);
        const name = escapeAdminHTML(getItemName(product));

        return `
            <tr>

                <td>
                    <input type="checkbox" data-id="${id}" aria-label="${t("adminOffers.chooseItem", { name })}"
                        ${selectedProducts.has(product.id) ? "checked" : ""}>
                </td>

                <td>
                    <div class="offers-product">
                        <img src="${escapeAdminHTML(getProductImageSrc(product, "../images/"))}" alt="">
                        ${name}
                    </div>
                </td>

                <td>${formatAdminPrice(addTax(product.originalPrice || product.price))}</td>

                <td>
                    ${product.discount > 0 ? `<span class="status active-status">${t("product.discountBadge", { percent: product.discount })}</span>` : "-"}
                </td>

                <td>${formatAdminPrice(addTax(product.price))}</td>

                <td>
                    ${product.discount > 0 ? `
                        <button type="button" class="end-offer-btn" data-id="${id}" aria-label="${t("adminOffers.endOfferOn", { name })}">
                            ${t("adminOffers.endOffer")}
                        </button>` : ""}
                </td>

            </tr>
        `;
    }).join("");
}


/* ==============================
   3. START AND END AN OFFER
============================== */

// The demo has the same steps as saveOffer() on the server.
// Every variant gets the same percent.
function getProductWithDiscount(product, discount) {

    function changePrice(item) {
        const originalPrice = item.originalPrice || item.price;

        return { ...item, originalPrice, price: getDiscountedPrice(originalPrice, discount) };
    }

    return { ...changePrice(product), discount, variants: (product.variants || []).map(changePrice) };
}

// discount: 0 ends the offer
async function saveOffer(productIds, discount) {

    let newProducts;

    if (SERVER_DATA) {
        newProducts = (await sendToServer("PUT", "admin/offers", { productIds, discount })).products;
    } else {
        newProducts = getStoreProducts()
            .filter(product => productIds.includes(product.id))
            .map(product => getProductWithDiscount(product, discount));
    }

    saveStoreProducts(getStoreProducts().map(function (product) {
        return newProducts.find(item => item.id === product.id) || product;
    }));

    renderOffersTable();
}

// The names of the chosen products that the store would sell for less than it paid
function getLosingProducts(discount) {
    return getStoreProducts()
        .filter(product => selectedProducts.has(product.id))
        .filter(product => getVariants(getProductWithDiscount(product, discount))
            .some(({ price, cost }) => (cost ?? null) !== null && price < cost))
        .map(getItemName);
}

offerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const count = selectedProducts.size;

    if (count === 0) {
        showNotification(t("adminOffers.chooseOne"), t("adminOffers.notStarted"), "error");
        return;
    }

    const discount = Number(offerDiscount.value);
    const losingProducts = getLosingProducts(discount);

    if (losingProducts.length > 0 && !await askToConfirm(
        t("adminOffers.lossTitle"),
        t("adminOffers.lossQuestion", {
            discount,
            names: new Intl.ListFormat(LANGUAGES[pageLanguage].locale).format(losingProducts)
        }),
        t("adminOffers.startOffer")
    )) {
        return;
    }

    runFormTask(offerForm, t("adminOffers.notStarted"), async function () {

        await saveOffer([...selectedProducts], discount);

        selectedProducts.clear();
        offerForm.reset();
        renderOffersTable();
        showNotification(
            t("adminOffers.started", { count, discount }),
            t("adminOffers.startedTitle")
        );
    });
});

offersBody.addEventListener("click", async function (event) {

    const button = event.target.closest(".end-offer-btn");

    if (!button) {
        return;
    }

    button.disabled = true;

    if (await runAdminTask(t("adminOffers.notEnded"), () => saveOffer([button.dataset.id], 0))) {
        showNotification(t("adminOffers.ended"), t("adminOffers.endedTitle"));
    } else {
        button.disabled = false;
    }
});

function selectProduct(productId, isSelected) {
    if (isSelected) {
        selectedProducts.add(productId);
    } else {
        selectedProducts.delete(productId);
    }
}

offersBody.addEventListener("change", function (event) {
    selectProduct(event.target.dataset.id, event.target.checked);
    renderOffersTable();

    // The table is new, so return the keyboard to the same box
    offersBody.querySelector(`input[data-id="${CSS.escape(event.target.dataset.id)}"]`)?.focus();
});

offerSelectAll.addEventListener("change", function () {
    getFilteredOffers().forEach(product => selectProduct(product.id, offerSelectAll.checked));
    renderOffersTable();
});

offersSearch.addEventListener("input", renderOffersTable);


/* ==============================
   4. COUPONS TABLE
============================== */

function getUsesText(uses) {

    if (!uses) {
        return t("adminOffers.noLimit");
    }

    return t("adminOffers.uses", { count: Number(uses) });
}

function renderCouponsTable() {

    const coupons = getStoreCoupons();

    if (coupons.length === 0) {
        renderEmptyRow(couponsBody, 5, t("adminOffers.noCoupons"));
        return;
    }

    couponsBody.innerHTML = coupons.map(function (coupon) {

        const code = escapeAdminHTML(coupon.code);

        return `
            <tr>

                <td><strong>${code}</strong></td>

                <td>${Number(coupon.percent)}%</td>

                <td>${getUsesText(coupon.usesPerCustomer)}</td>

                <td>
                    <span class="status ${coupon.isActive ? "active-status" : "out-stock"}">
                        ${t(coupon.isActive ? "admin.active" : "adminOffers.stopped")}
                    </span>
                </td>

                <td class="actions">

                    <button class="view-btn" type="button" data-code="${code}" data-action="uses"
                        aria-label="${t("adminOffers.changeUses", { code })}">
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button class="edit-btn" type="button" data-code="${code}" data-action="status"
                        aria-label="${t(coupon.isActive ? "adminOffers.stop" : "adminOffers.start", { code })}">
                        <i class="fa-solid ${coupon.isActive ? "fa-pause" : "fa-play"}"></i>
                    </button>

                    <button class="delete-btn" type="button" data-code="${code}" aria-label="${t("admin.deleteItem", { name: code })}">
                        <i class="fa-solid fa-trash"></i>
                    </button>

                </td>

            </tr>
        `;
    }).join("");
}


/* ==============================
   5. ADD, EDIT, AND DELETE A COUPON
============================== */

function showCoupons(coupons) {

    if (SERVER_DATA) {
        SERVER_DATA.coupons = coupons;
    } else {
        localStorage.setItem("faynexCoupons", JSON.stringify(coupons));
    }

    renderCouponsTable();
}

// An empty field is null: no limit
function getUsesValue(input) {
    return input.value ? Number(input.value) : null;
}

couponForm.addEventListener("submit", function (event) {

    event.preventDefault();

    runFormTask(couponForm, t("adminOffers.couponNotAdded"), async function () {

        const code = document.getElementById("coupon-code").value.trim().toUpperCase();
        const percent = Number(document.getElementById("coupon-percent").value);

        const usesPerCustomer = getUsesValue(document.getElementById("coupon-uses"));

        let coupon = { code, percent, usesPerCustomer, isActive: true, createdAt: new Date().toISOString() };

        if (SERVER_DATA) {
            coupon = (await sendToServer("POST", "admin/coupons", { code, percent, usesPerCustomer })).coupon;
        } else if (getStoreCoupons().some(item => item.code === code)) {
            throw new Error(t("adminOffers.usedCode"));
        }

        showCoupons([coupon, ...getStoreCoupons()]);
        couponForm.reset();
        showNotification(t("adminOffers.couponAdded", { code }), t("adminOffers.couponAddedTitle"));
    });
});

async function editCoupon(code, changes) {

    if (SERVER_DATA) {
        await sendToServer("PUT", "admin/coupons/" + encodeURIComponent(code), changes);
    }

    showCoupons(getStoreCoupons().map(function (coupon) {
        return coupon.code === code ? { ...coupon, ...changes } : coupon;
    }));
}

function openUsesForm(coupon) {

    const modal = openAdminModal(t("admin.editItem", { name: coupon.code }), `
        <form class="modal-form">

            <div class="input-group">
                <label for="edit-coupon-uses">${t("adminOffers.usesPerCustomer")}</label>
                <input type="number" id="edit-coupon-uses" min="1" max="100" step="1" placeholder="${t("adminOffers.noLimit")}"
                    value="${Number(coupon.usesPerCustomer) || ""}">
            </div>

            <button type="submit" class="save-btn">
                <i class="fa-solid fa-floppy-disk"></i>
                ${t("common.saveChanges")}
            </button>

        </form>
    `, [{ text: t("common.cancel"), onClick: closeAdminModal }]);

    const form = modal.querySelector("form");
    const input = modal.querySelector("input");

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        runFormTask(form, t("adminOffers.couponNotChanged"), async function () {
            await editCoupon(coupon.code, { usesPerCustomer: getUsesValue(input) });
            closeAdminModal();
            showNotification(t("adminOffers.couponChanged"), t("adminOffers.couponChangedTitle"));
        });
    });

    input.focus();
}

async function deleteCoupon(code) {

    closeAdminModal();

    if (SERVER_DATA && !await runAdminTask(t("admin.notDeleted"), function () {
        return sendToServer("DELETE", "admin/coupons/" + encodeURIComponent(code));
    })) {
        return;
    }

    showCoupons(getStoreCoupons().filter(coupon => coupon.code !== code));
    showNotification(t("admin.itemDeleted", { name: code }), t("adminOffers.couponDeletedTitle"));
}

couponsBody.addEventListener("click", function (event) {

    const button = event.target.closest("button[data-code]");

    if (!button) {
        return;
    }

    const { code, action } = button.dataset;
    const coupon = getStoreCoupons().find(item => item.code === code);

    if (action === "uses") {
        openUsesForm(coupon);
        return;
    }

    if (action === "status") {
        runAdminTask(t("adminOffers.couponNotChanged"), () => editCoupon(code, { isActive: !coupon.isActive }));
        return;
    }

    openAdminModal(
        t("adminOffers.deleteCoupon"),
        `<p>${t("adminOffers.deleteCouponQuestion", { code: `<strong>${escapeAdminHTML(code)}</strong>` })}</p>`,
        [
            { text: t("common.cancel"), onClick: closeAdminModal },
            { text: t("admin.delete"), className: "modal-delete-btn", onClick: () => deleteCoupon(code) }
        ]
    );
});


/* ==============================
   6. INITIALIZE OFFERS PAGE
============================== */

renderOffersTable();
renderCouponsTable();
