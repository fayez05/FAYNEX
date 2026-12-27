/* ==================================================
   FAYNEX - ADMIN PRODUCT OPTIONS
   The colors, options, and specifications in the product
   form, and the price and stock of every combination.
   Used by admin-add-product.js
================================================== */


/* ==============================
   1. FORM ELEMENTS
============================== */

const colorRows = document.getElementById("color-rows");
const optionRows = document.getElementById("option-rows");
const specificationRows = document.getElementById("specification-rows");
const variantsBox = document.getElementById("variants-box");
const variantsHead = document.getElementById("variants-head");
const variantsBody = document.getElementById("variants-body");
const restoreVariantsButton = document.getElementById("restore-variants-btn");

const MAX_OPTIONS = 3;
const MAX_VARIANTS = 100;

// The numbers of every combination, so they stay after changing the options
const variantNumbers = new Map();

// Combinations that the store does not sell
const removedVariants = new Set();


/* ==============================
   2. COLOR AND OPTION ROWS
============================== */

function createRow(html) {

    const row = document.createElement("div");
    row.className = "choice-row";
    row.innerHTML = `
        ${html}
        <button type="button" class="remove-row-btn" aria-label="${t("common.remove")}">
            <i class="fa-solid fa-trash"></i>
        </button>
    `;

    row.querySelector(".remove-row-btn").addEventListener("click", function () {
        row.remove();
        renderVariants();
    });

    return row;
}

// color: { name, image }. Without a picture, it shows the image of the product.
function addColorRow(color, hasOwnImage) {

    const row = createRow(`
        <input type="text" class="color-name" list="color-names" maxlength="50" placeholder="${t("adminAddProduct.colorExample")}"
            aria-label="${t("adminAddProduct.colorName")}">
        <label class="color-picture">
            <img class="color-preview" alt="" hidden>
            <span>${t("adminAddProduct.choosePicture")}</span>
            <input type="file" accept="image/*">
        </label>
    `);

    const preview = row.querySelector(".color-preview");

    function showPicture(src) {
        preview.src = src;
        preview.hidden = false;
        row.querySelector(".color-picture span").textContent = t("adminProfile.changePicture");
    }

    row.querySelector(".color-name").value = color?.name || "";

    if (hasOwnImage) {
        row.savedImage = color.image;
        showPicture(getProductImageSrc(color, "../images/"));
    }

    row.querySelector('input[type="file"]').addEventListener("change", async function (event) {

        const imageData = await readImageInput(event.target);

        if (imageData) {
            row.newImage = imageData;
            showPicture(imageData);
        }
    });

    colorRows.appendChild(row);

    return row;
}

function addOptionRow(name = "", values = []) {

    const row = createRow(`
        <input type="text" class="option-name" maxlength="50" placeholder="${t("adminAddProduct.optionExample")}" aria-label="${t("adminAddProduct.optionName")}">
        <input type="text" class="option-values" maxlength="500" placeholder="${t("adminAddProduct.optionValuesExample")}" aria-label="${t("adminAddProduct.optionValues")}">
    `);

    row.querySelector(".option-name").value = name;
    row.querySelector(".option-values").value = values.join(", ");
    optionRows.appendChild(row);
    updateAddOptionButton();

    return row;
}

function updateAddOptionButton() {
    document.getElementById("add-option-btn").hidden = optionRows.children.length >= MAX_OPTIONS;
}

// Rows without a name or without values are not used
function getFormColors() {
    return Array.from(colorRows.children)
        .map(row => ({ row, name: row.querySelector(".color-name").value.trim() }))
        .filter(color => color.name);
}

function getFormOptions() {
    return Array.from(optionRows.children)
        .map(function (row) {
            const values = row.querySelector(".option-values").value.split(/[,،]/).map(value => value.trim());

            return {
                name: row.querySelector(".option-name").value.trim(),
                values: [...new Set(values.filter(Boolean))]
            };
        })
        .filter(option => option.values.length > 0);
}

// A new product starts with the usual options of its category
function showCategoryOptions(category) {

    const isEmpty = Array.from(optionRows.querySelectorAll(".option-values")).every(input => !input.value.trim());

    if (isEmpty) {
        optionRows.replaceChildren();
        (CATEGORY_OPTIONS[category] || []).forEach(name => addOptionRow(name));
        updateAddOptionButton();
    }
}


/* ==============================
   3. SPECIFICATION ROWS
============================== */

function addSpecificationRow({ name = "", value = "" } = {}) {

    const row = createRow(`
        <input type="text" class="specification-name" maxlength="50" placeholder="${t("adminAddProduct.specificationExample")}"
            aria-label="${t("adminAddProduct.specificationName")}">
        <input type="text" class="specification-value" maxlength="200" aria-label="${t("adminAddProduct.specificationValue")}">
    `);

    row.querySelector(".specification-name").value = name;
    row.querySelector(".specification-value").value = value;
    specificationRows.appendChild(row);

    return row;
}

// Rows without a value are not saved
function getFormSpecifications() {
    return Array.from(specificationRows.children)
        .map(function (row) {
            return {
                name: row.querySelector(".specification-name").value.trim(),
                value: row.querySelector(".specification-value").value.trim()
            };
        })
        .filter(item => item.value);
}

// The fields change with the category. What the admin wrote stays.
function showCategorySpecifications(category) {

    const specifications = getFormSpecifications();
    const names = specifications.map(item => item.name);

    const emptyFields = (CATEGORY_SPECIFICATIONS[category] || [])
        .filter(name => !names.includes(name))
        .map(name => ({ name }));

    specificationRows.replaceChildren();
    [...specifications, ...emptyFields].forEach(addSpecificationRow);
}


/* ==============================
   4. PRICE AND STOCK TABLE
============================== */

// Every color with every value: [{ color: "Black", option: "16GB / 512GB" }]
function getCombinations() {

    const colors = getFormColors().map(color => color.name);
    const options = getFormOptions();

    if (colors.length === 0 && options.length === 0) {
        return [];
    }

    const optionTexts = options.reduce(function (texts, { values }) {
        return texts.flatMap(text => values.map(value => text ? text + OPTION_SEPARATOR + value : value));
    }, [""]);

    return (colors.length > 0 ? [...new Set(colors)] : [""])
        .flatMap(color => optionTexts.map(option => ({ color, option })));
}

function getVariantKey({ color, option }) {
    return JSON.stringify([color, option]);
}

// A new combination starts with the numbers of the most similar one,
// or with the ones of the product
function getStartNumbers(combination) {

    const values = getVariantValues(combination);
    let closest = getMainNumbers();
    let mostSameValues = -1;

    variantNumbers.forEach(function (numbers, key) {

        const [color, option] = JSON.parse(key);
        const sameValues = getVariantValues({ color, option }).filter(value => values.includes(value)).length;

        if (sameValues > mostSameValues) {
            mostSameValues = sameValues;
            closest = { originalPrice: numbers.originalPrice, cost: numbers.cost, stock: "" };
        }
    });

    return closest;
}

function createVariantRow(combination) {

    const key = getVariantKey(combination);

    if (!variantNumbers.has(key)) {
        variantNumbers.set(key, { ...getStartNumbers(combination) });
    }

    const numbers = variantNumbers.get(key);
    const name = escapeAdminHTML(getVariantText(combination));
    const row = document.createElement("tr");

    row.innerHTML = `
        <th scope="row">${name}</th>
        <td><input type="number" data-field="originalPrice" min="0.01" max="1000000" step="0.01" required
            aria-label="${t("adminAddProduct.priceOf", { name })}"></td>
        <td><input type="number" data-field="cost" min="0" max="1000000" step="0.01" placeholder="${t("adminAddProduct.optional")}"
            aria-label="${t("adminAddProduct.costOf", { name })}"></td>
        <td><input type="number" data-field="stock" min="0" max="1000000" step="1" placeholder="0" required
            aria-label="${t("adminAddProduct.stockOf", { name })}"></td>
        <td class="variant-customer-price"></td>
        <td class="variant-profit"></td>
        <td>
            <button type="button" class="remove-row-btn" aria-label="${t("adminAddProduct.removeItem", { name })}">
                <i class="fa-solid fa-trash"></i>
            </button>
        </td>
    `;

    function showResult() {
        row.querySelector(".variant-customer-price").textContent = getCustomerPriceText(numbers.originalPrice);
        row.querySelector(".variant-profit").textContent = getProfitText(numbers) || "-";
    }

    row.querySelectorAll("input").forEach(function (input) {

        input.value = numbers[input.dataset.field];

        input.addEventListener("input", function () {
            numbers[input.dataset.field] = input.value;
            showResult();
        });
    });

    row.querySelector(".remove-row-btn").addEventListener("click", function () {
        removedVariants.add(key);
        renderVariants();
    });

    showResult();

    return row;
}

function getSoldCombinations() {
    return getCombinations().filter(combination => !removedVariants.has(getVariantKey(combination)));
}

function renderVariants() {

    const combinations = getCombinations();
    const soldCombinations = getSoldCombinations();
    const isTooMany = combinations.length > MAX_VARIANTS;

    updateAddOptionButton();

    variantsBox.hidden = combinations.length === 0;
    variantsBody.replaceChildren(...(isTooMany ? [] : soldCombinations.map(createVariantRow)));

    document.getElementById("variants-error").textContent = isTooMany
        ? t("adminAddProduct.tooManyNow", { number: combinations.length, maximum: MAX_VARIANTS })
        : "";

    const removedCount = combinations.length - soldCombinations.length;

    restoreVariantsButton.hidden = removedCount === 0;
    restoreVariantsButton.textContent = t("adminAddProduct.bringBack", { number: removedCount });

    variantsHead.textContent =
        [getFormColors().length > 0 ? t("product.color") : "", ...getFormOptions().map(option => option.name)]
            .filter(Boolean).join(OPTION_SEPARATOR);

    // With combinations, each one has its own numbers
    document.querySelectorAll("[data-single-item]").forEach(function (group) {
        group.hidden = combinations.length > 0;
        group.querySelector("input").disabled = combinations.length > 0;
    });
}


/* ==============================
   5. FILL AND READ
============================== */

function fillProductOptions(product) {

    product.colors.forEach(color => addColorRow(color, color.image !== product.image));
    product.specifications.forEach(addSpecificationRow);

    if (product.specifications.length === 0) {
        showCategorySpecifications(product.category);
    }

    getOptionGroups(product)
        .filter(group => group.position > 0)
        .forEach(group => addOptionRow(group.name, group.values));

    (product.variants || []).forEach(function (variant) {
        variantNumbers.set(getVariantKey(variant), {
            originalPrice: variant.originalPrice,
            cost: variant.cost ?? "",
            stock: variant.stock,
            previousStock: variant.stock
        });
    });

    // The admin removed these before
    getCombinations().map(getVariantKey)
        .filter(key => !variantNumbers.has(key))
        .forEach(key => removedVariants.add(key));

    renderVariants();
}

// The message for the admin, or "" when everything is right
function getOptionsError() {

    const colorNames = getFormColors().map(color => color.name);
    const options = getFormOptions();
    const optionNames = options.map(option => option.name);

    if (Array.from(colorRows.children).some(row => row.newImage && !row.querySelector(".color-name").value.trim())) {
        return t("adminAddProduct.enterColorNames");
    }

    if (new Set(colorNames).size !== colorNames.length) {
        return t("adminAddProduct.sameColor");
    }

    if (optionNames.includes("")) {
        return t("adminAddProduct.enterOptionNames");
    }

    if (new Set(optionNames).size !== optionNames.length) {
        return t("adminAddProduct.sameOption");
    }

    if (options.some(option => option.values.some(value => value.includes(OPTION_SEPARATOR)))) {
        return t("adminAddProduct.wrongOptionValue", { separator: OPTION_SEPARATOR });
    }

    const specificationNames = getFormSpecifications().map(item => item.name);

    if (specificationNames.includes("")) {
        return t("adminAddProduct.enterSpecificationNames");
    }

    if (new Set(specificationNames).size !== specificationNames.length) {
        return t("adminAddProduct.sameSpecification");
    }

    const combinationsCount = getCombinations().length;

    if (combinationsCount > MAX_VARIANTS) {
        return t("adminAddProduct.tooMany", { maximum: MAX_VARIANTS });
    }

    if (combinationsCount > 0 && getSoldCombinations().length === 0) {
        return t("adminAddProduct.keepOne");
    }

    return "";
}

// The numbers of the form, ready to save
function getFormVariants() {
    return getSoldCombinations().map(function (combination) {

        const { originalPrice, cost, stock, previousStock } = variantNumbers.get(getVariantKey(combination));

        return {
            ...combination,
            originalPrice: roundMoney(originalPrice),
            price: getDiscountedPrice(roundMoney(originalPrice), getFormDiscount()),
            cost: cost === "" ? null : roundMoney(cost),
            stock: Math.floor(Number(stock) || 0),
            previousStock
        };
    });
}

// uploadImage: saves a new picture, and returns its path
async function getSavedColors(productImage, uploadImage) {

    const colors = [];

    for (const { row, name } of getFormColors()) {
        colors.push({
            name,
            image: row.newImage ? await uploadImage(row.newImage) : row.savedImage || productImage
        });
    }

    return colors;
}


/* ==============================
   6. FORM EVENTS
============================== */

document.getElementById("add-color-btn").addEventListener("click", function () {
    addColorRow().querySelector(".color-name").focus();
});

document.getElementById("add-option-btn").addEventListener("click", function () {
    addOptionRow().querySelector(".option-name").focus();
});

document.getElementById("add-specification-btn").addEventListener("click", function () {
    addSpecificationRow().querySelector(".specification-name").focus();
});

// "change" runs after the admin finishes writing
[colorRows, optionRows].forEach(function (rows) {
    rows.addEventListener("change", renderVariants);
});

restoreVariantsButton.addEventListener("click", function () {
    removedVariants.clear();
    renderVariants();
});
