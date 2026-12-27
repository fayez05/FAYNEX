/* ==================================================
   FAYNEX - LANGUAGES
   No text is written inside the pages or the code. Every
   text has a name, and js/locales/ has one file for each
   language with the same names.

   Usage in HTML:
   <h1 data-i18n="cart.title"></h1>
   <input data-i18n-placeholder="login.emailHint">

   Usage in JavaScript:
   t("cart.title")
   t("cart.itemsLeft", { count: 3 })

   This file is loaded inside <head>, so the page has
   its language and direction before it appears.
================================================== */


/* ==============================
   1. THE LANGUAGES
   A new language needs a file in js/locales/ and a line here.
   latn: the numbers are always 1 2 3
============================== */

const LANGUAGES = {
    en: { name: "English", shortName: "EN", direction: "ltr", locale: "en-US", dateLocale: "en-GB", texts: TEXTS_EN },
    ar: { name: "العربية", shortName: "عربي", direction: "rtl", locale: "ar-JO-u-nu-latn", dateLocale: "ar-JO-u-nu-latn", texts: TEXTS_AR }
};

const DEFAULT_LANGUAGE = "en";


/* ==============================
   2. THE LANGUAGE OF THIS PAGE
   1. The button, until the browser closes (a cookie)
   2. The main language of the account, or the last
      choice of a guest (localStorage)
   3. The language of the browser
============================== */

const LANGUAGE_COOKIE = "faynexLanguage";

function getChosenLanguage() {
    return new RegExp(`(?:^|; )${LANGUAGE_COOKIE}=(\\w+)`).exec(document.cookie)?.[1];
}

function chooseLanguage(language) {
    document.cookie = `${LANGUAGE_COOKIE}=${language}; path=/; SameSite=Lax`;
}

function getMainLanguage() {
    return localStorage.getItem("faynexLanguage");
}

// The page opens in it from now on
function setMainLanguage(language) {
    localStorage.setItem("faynexLanguage", language);
    document.cookie = `${LANGUAGE_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

const pageLanguage = [
    getChosenLanguage(),
    getMainLanguage(),
    ...navigator.languages.map(language => language.split("-")[0]),
    DEFAULT_LANGUAGE
].find(language => Object.hasOwn(LANGUAGES, language ?? ""));

const otherLanguage = Object.keys(LANGUAGES).find(language => language !== pageLanguage);

document.documentElement.lang = pageLanguage;
document.documentElement.dir = LANGUAGES[pageLanguage].direction;


/* ==============================
   3. GET A TEXT BY ITS NAME
============================== */

const pluralRules = new Intl.PluralRules(LANGUAGES[pageLanguage].locale);

// With a count, the text can have a form for one, two, few, and many:
// "cart.items_one", "cart.items_two", ... The browser knows which one.
function t(name, values = {}) {

    const { texts } = LANGUAGES[pageLanguage];
    const form = "count" in values ? pluralRules.select(values.count) : "";
    const text = texts[`${name}_${form}`] ?? texts[`${name}_other`] ?? texts[name];

    if (text === undefined) {
        console.error(`Missing text: ${name}`);
        return name;
    }

    return text.replace(/\{\{(\w+)\}\}/g, (match, key) => values[key] ?? match);
}


/* ==============================
   4. FILL THE TEXTS OF THE PAGE
============================== */

const TRANSLATED_ATTRIBUTES = ["placeholder", "aria-label", "alt", "title"];

function translateElement(element) {

    if (element.dataset.i18n) {
        element.textContent = t(element.dataset.i18n);
    }

    TRANSLATED_ATTRIBUTES.forEach(function (attribute) {
        const name = element.getAttribute("data-i18n-" + attribute);

        if (name) {
            element.setAttribute(attribute, t(name));
        }
    });
}

const TRANSLATED_ELEMENTS = ["data-i18n", ...TRANSLATED_ATTRIBUTES.map(name => "data-i18n-" + name)]
    .map(name => `[${name}]`).join();

function translateInside(container) {

    if (container.matches?.(TRANSLATED_ELEMENTS)) {
        translateElement(container);
    }

    container.querySelectorAll(TRANSLATED_ELEMENTS).forEach(translateElement);
}

// Fills every part while the browser reads the page,
// so the visitor never sees it without texts
function translateNewParts(changes) {
    changes
        .flatMap(change => [...change.addedNodes])
        .filter(node => node.nodeType === Node.ELEMENT_NODE)
        .forEach(translateInside);
}

const pageReader = new MutationObserver(translateNewParts);

pageReader.observe(document, { childList: true, subtree: true });
translateInside(document);

// The scripts of the page add their own parts later, with t()
document.addEventListener("DOMContentLoaded", function () {
    translateNewParts(pageReader.takeRecords());
    pageReader.disconnect();
});


/* ==============================
   5. DATES
============================== */

// options: the same as toLocaleDateString()
function formatDate(date, options) {
    return new Date(date).toLocaleDateString(LANGUAGES[pageLanguage].dateLocale, options);
}


/* ==============================
   6. THE MESSAGES OF THE FIELDS
   The browser writes "Please fill out this field"
   in its own language, not in the language of the page
============================== */

function getFieldMessage(field) {

    const { validity } = field;

    if (validity.valueMissing) {
        return t({
            checkbox: "field.checkBox", radio: "field.chooseOne", file: "field.chooseFile", "select-one": "field.chooseOne"
        }[field.type] ?? "field.required");
    }

    if (validity.typeMismatch) {
        return t("field.wrongEmail");
    }

    if (validity.badInput) {
        return t("field.wrongNumber");
    }

    if (validity.tooShort) {
        return t("field.tooShort", { minimum: field.minLength });
    }

    if (validity.rangeUnderflow) {
        return t("field.tooSmall", { minimum: field.min });
    }

    if (validity.rangeOverflow) {
        return t("field.tooBig", { maximum: field.max });
    }

    // The title says what is right
    return field.title || t("field.wrongValue");
}

const fieldsWithMessage = new Set();

function clearFieldMessages() {
    fieldsWithMessage.forEach(field => field.setCustomValidity(""));
    fieldsWithMessage.clear();
}

document.addEventListener("invalid", function ({ target }) {
    if (!target.validity.customError) {
        target.setCustomValidity(getFieldMessage(target));
        fieldsWithMessage.add(target);
    }
}, true);

// Before the page checks its fields again
["input", "change", "click"].forEach(function (eventName) {
    document.addEventListener(eventName, clearFieldMessages, true);
});


/* ==============================
   7. THE LANGUAGE BUTTON
============================== */

// Shows the name of the other language, so people
// who cannot read this one can still find it
function createLanguageButton() {

    const { name, shortName } = LANGUAGES[otherLanguage];

    return `
        <button class="language-button" type="button" lang="${otherLanguage}" aria-label="${name}">
            <i class="fa-solid fa-globe"></i>
            <span>${shortName}</span>
        </button>
    `;
}

document.addEventListener("click", function (event) {

    if (!event.target.closest(".language-button")) {
        return;
    }

    // An account keeps its main language. A guest has only this choice.
    if (getCurrentUser()) {
        chooseLanguage(otherLanguage);
    } else {
        setMainLanguage(otherLanguage);
    }

    window.location.reload();
});


/* ==============================
   8. THE MAIN LANGUAGE OF THE ACCOUNT
============================== */

// After login, and after the main language changes in the profile.
// The accounts of the demo that are older than this have no language.
function openInAccountLanguage({ language }) {
    setMainLanguage(Object.hasOwn(LANGUAGES, language ?? "") ? language : pageLanguage);
}

// For the forms. The languages have their own names, so everyone finds theirs.
function fillLanguageList(select, selectedLanguage) {
    select.replaceChildren(...Object.entries(LANGUAGES).map(function ([language, { name }]) {
        const option = new Option(name, language, false, language === selectedLanguage);
        option.lang = language;

        return option;
    }));
}

// It can be changed from another device. main.js calls this in every page.
function useAccountLanguage({ language }) {

    if (!Object.hasOwn(LANGUAGES, language ?? "") || language === getMainLanguage()) {
        return;
    }

    const isChosen = Boolean(getChosenLanguage());

    localStorage.setItem("faynexLanguage", language);

    // Only if the browser really saved it, or the page would open again forever
    if (!isChosen && language !== pageLanguage && getMainLanguage() === language) {
        window.location.reload();
    }
}
