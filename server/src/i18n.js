/* ==================================================
   LANGUAGES
   The errors and emails in the language of the customer.
   Every text has a name, and locales/ has one file for
   each language, like js/i18n.js on the website.
================================================== */

import ar from "./locales/ar.js";
import en from "./locales/en.js";

// latn: the numbers are always 1 2 3
export const LANGUAGES = {
    en: { direction: "ltr", locale: "en-US", texts: en },
    ar: { direction: "rtl", locale: "ar-JO-u-nu-latn", texts: ar }
};

// The website sends its language with every request
export function getRequestLanguage(req) {
    return req.acceptsLanguages(Object.keys(LANGUAGES)) || "en";
}

// With a count, the text can have a form for one, two, few, and many
export function t(language, name, values = {}) {

    const { locale, texts } = LANGUAGES[language];
    const form = "count" in values ? new Intl.PluralRules(locale).select(values.count) : "";
    const text = texts[`${name}_${form}`] ?? texts[`${name}_other`] ?? texts[name];

    return text?.replace(/\{\{(\w+)\}\}/g, (match, key) => values[key] ?? match);
}

export function formatPrice(language, price) {

    const amount = price.toLocaleString(LANGUAGES[language].locale, {
        minimumFractionDigits: 2, maximumFractionDigits: 2
    });

    return `${amount} ${t(language, "emails.currency")}`;
}
