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
   2. WORDS IN BOTH LANGUAGES
   A word is { en: "Black", ar: "أسود" }. The language files know
   the usual ones, so the second field shows only for a new word.
============================== */

const isArabic = text => /[\u0600-\u06FF]/.test(text);

// The admin can write an English word on the Arabic page, and the opposite
const getWordLanguage = text => isArabic(text) ? "ar" : "en";
const getOtherLanguage = text => isArabic(text) ? "en" : "ar";

function findKnownWord(text) {

    // Codes are the same in every language: 4K, M5
    if (!isArabic(text) && !/[A-Za-z]{2}/.test(text)) {
        return { en: text, ar: text };
    }

    const number = /[\d.]+/.exec(text)?.[0] ?? "";
    const compact = value => simplifyText(value).replace(/[ -]/g, "");

    for (const [name, englishText] of Object.entries(TEXTS_EN).filter(([name]) => /^(word|unit)\./.test(name))) {

        const en = englishText.replace("{{number}}", number);
        const ar = TEXTS_AR[name].replace("{{number}}", number);

        if ([en, ar].some(value => compact(value) === compact(text))) {
            // The saved variants have the English one, so it stays as it was written
            return { en: isArabic(text) ? en : text, ar };
        }
    }

    return undefined;
}

// list: many words with a comma between them
function createWordFieldHTML({ className, maxLength, label, placeholder = "", list = "" }) {
    return `
        <span class="word-field ${className}-field">
            <input type="text" class="${className}" maxlength="${maxLength}" dir="auto"
                placeholder="${escapeAdminHTML(placeholder)}" aria-label="${label}" ${list && `list="${list}"`}>
            <input type="text" class="other-language" maxlength="${maxLength}" dir="auto" hidden>
        </span>
    `;
}

function splitWords(input) {
    return (input.matches(".option-values, .option-values + input") ? input.value.split(/[,،]/) : [input.value])
        .map(value => value.trim())
        .filter(Boolean);
}

// The words of a field. The second field has only the ones that nobody knows.
function readWords(row, className) {

    const input = row.querySelector("." + className);
    const otherWords = splitWords(input.nextElementSibling);

    return [...new Set(splitWords(input))].map(function (text) {
        const knownWord = findKnownWord(text);
        const savedWord = knownWord && input.savedWords?.find(word => word[pageLanguage] === text);

        return savedWord ?? knownWord
            ?? { [getWordLanguage(text)]: text, [getOtherLanguage(text)]: otherWords.shift() ?? "" };
    });
}

const readWord = (row, className) => readWords(row, className)[0];

// Until the admin writes the English of a new word, the Arabic is its name
const getWordKey = word => word.en || word.ar;

function showOtherLanguage(input) {

    const otherInput = input.nextElementSibling;
    const newWords = splitWords(input).filter(text => !findKnownWord(text));
    const words = newWords.join(t("common.comma"));

    otherInput.hidden = newWords.length === 0;
    otherInput.placeholder = t(isArabic(words) ? "adminAddProduct.inEnglish" : "adminAddProduct.inArabic", { words });
    otherInput.setAttribute("aria-label", otherInput.placeholder);
}

// englishWords: from the saved product, or the usual ones of the category
function fillWords(row, className, englishWords, translatedWords = {}) {

    const input = row.querySelector("." + className);
    const words = englishWords.filter(Boolean)
        .map(en => ({ en, ar: translatedWords[en] ?? getArabicWord(en) ?? "" }));
    const separator = t("common.comma");
    const getShownText = word => word[pageLanguage] || word.en;

    input.savedWords = words;
    input.value = words.map(getShownText).join(separator);
    input.nextElementSibling.value = words
        .filter(word => !findKnownWord(getShownText(word)))
        .map(word => word[getOtherLanguage(getShownText(word))]).join(separator);

    showOtherLanguage(input);
}

[colorRows, optionRows, specificationRows].forEach(function (rows) {
    rows.addEventListener("input", function ({ target }) {
        if (target.matches(".word-field input:first-child")) {
            showOtherLanguage(target);
        }
    });
});

// For the translate buttons: the new words that are written in this language
function getNewWordFields(language) {
    return [...document.querySelectorAll(".word-field .other-language:not([hidden])")].map(function (target) {
        const newWords = splitWords(target.previousElementSibling).filter(text => !findKnownWord(text));

        return { text: newWords.join(", "), target };
    }).filter(({ text }) => getWordLanguage(text) === language);
}

function getAllFormWords() {
    return [
        ...getFormColors().map(color => color.word),
        ...getFormOptions().flatMap(option => [option.word, ...option.valueWords]),
        ...getFormSpecifications().flatMap(item => [item.word, item.valueWord])
    ].filter(Boolean);
}

// { Black: "أسود" }, for the translation of the product
function getFormWords() {
    return Object.fromEntries(getAllFormWords().map(word => [getWordKey(word), word.ar || word.en]));
}


/* ==============================
   3. COLOR AND OPTION ROWS
============================== */

const USUAL_COLORS = [
    "Black", "White", "Silver", "Gray", "Gold", "Blue", "Green", "Red", "Pink", "Purple"
];

document.getElementById("color-names").append(...USUAL_COLORS.map(color => new Option("", t(`word.${color}`))));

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
function addColorRow(color, hasOwnImage, translatedWords) {

    const row = createRow(`
        ${createWordFieldHTML({
            className: "color-name", maxLength: 50, list: "color-names",
            label: t("adminAddProduct.colorName"), placeholder: t("adminAddProduct.colorExample")
        })}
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

    fillWords(row, "color-name", [color?.name], translatedWords);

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

function addOptionRow(name = "", values = [], translatedWords = {}) {

    const row = createRow(`
        ${createWordFieldHTML({
            className: "option-name", maxLength: 50,
            label: t("adminAddProduct.optionName"), placeholder: t("adminAddProduct.optionExample")
        })}
        ${createWordFieldHTML({
            className: "option-values", maxLength: 500,
            label: t("adminAddProduct.optionValues"), placeholder: t("adminAddProduct.optionValuesExample")
        })}
    `);

    fillWords(row, "option-name", [name], translatedWords);
    fillWords(row, "option-values", values, translatedWords);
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
        .map(row => ({ row, word: readWord(row, "color-name") }))
        .filter(color => color.word)
        .map(({ row, word }) => ({ row, word, name: getWordKey(word) }));
}

function getFormOptions() {
    return Array.from(optionRows.children)
        .map(function (row) {
            const word = readWord(row, "option-name");
            const valueWords = readWords(row, "option-values");

            return {
                word,
                valueWords,
                name: word ? getWordKey(word) : "",
                values: [...new Set(valueWords.map(getWordKey))]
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
   4. SPECIFICATION ROWS
============================== */

function addSpecificationRow({ name = "", value = "" } = {}, translatedWords = {}) {

    const row = createRow(`
        ${createWordFieldHTML({
            className: "specification-name", maxLength: 50,
            label: t("adminAddProduct.specificationName"), placeholder: t("adminAddProduct.specificationExample")
        })}
        ${createWordFieldHTML({
            className: "specification-value", maxLength: 200, label: t("adminAddProduct.specificationValue")
        })}
    `);

    fillWords(row, "specification-name", [name], translatedWords);
    fillWords(row, "specification-value", [value], translatedWords);
    specificationRows.appendChild(row);

    return row;
}

// Rows without a value are not saved
function getFormSpecifications() {
    return Array.from(specificationRows.children)
        .map(row => ({ word: readWord(row, "specification-name"), valueWord: readWord(row, "specification-value") }))
        .filter(item => item.valueWord)
        .map(function ({ word, valueWord }) {
            return { word, valueWord, name: word ? getWordKey(word) : "", value: getWordKey(valueWord) };
        });
}

// The fields change with the category. What the admin wrote stays.
function showCategorySpecifications(category) {

    const names = getFormSpecifications().map(item => item.name);

    const emptyFields = (CATEGORY_SPECIFICATIONS[category] || [])
        .filter(name => !names.includes(name))
        .map(name => ({ name }));

    Array.from(specificationRows.children)
        .filter(row => !readWord(row, "specification-value"))
        .forEach(row => row.remove());

    emptyFields.forEach(item => addSpecificationRow(item));
}


/* ==============================
   5. PRICE AND STOCK TABLE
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
    const name = escapeAdminHTML(getVariantText(combination, { translations: { ar: { words: getFormWords() } } }));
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
        [getFormColors().length > 0 ? t("product.color") : "", ...getFormOptions().map(option => option.word?.[pageLanguage])]
            .filter(Boolean).join(OPTION_SEPARATOR);

    // With combinations, each one has its own numbers
    document.querySelectorAll("[data-single-item]").forEach(function (group) {
        group.hidden = combinations.length > 0;
        group.querySelector("input").disabled = combinations.length > 0;
    });
}


/* ==============================
   6. FILL AND READ
============================== */

function fillProductOptions(product) {

    const { words } = product.translations?.ar ?? {};

    product.colors.forEach(color => addColorRow(color, color.image !== product.image, words));
    product.specifications.forEach(item => addSpecificationRow(item, words));

    if (product.specifications.length === 0) {
        showCategorySpecifications(product.category);
    }

    getOptionGroups(product)
        .filter(group => group.position > 0)
        .forEach(group => addOptionRow(group.name, group.values, words));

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

    if (Array.from(colorRows.children).some(row => row.newImage && !readWord(row, "color-name"))) {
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

    const newWord = getAllFormWords().find(word => !word.en || !word.ar);

    if (newWord) {
        return t("adminAddProduct.bothLanguages", { word: getWordKey(newWord) });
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
   7. FORM EVENTS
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
