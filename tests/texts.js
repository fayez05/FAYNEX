/* ==================================================
   TEXTS OF THE LANGUAGES
   Reads js/locales/, and finds words of the other
   language in a page.
================================================== */

import { readFileSync } from "node:fs";
import vm from "node:vm";

// The files are written for the browser, so they have no exports
function readTexts(language) {
    const code = readFileSync(`js/locales/${language}.js`, "utf8");

    return vm.runInNewContext(`${code}; TEXTS_${language.toUpperCase()}`);
}

export const texts = { en: readTexts("en"), ar: readTexts("ar") };


/* ==================== Words of the Other Language ==================== */

// Order numbers and emails are the same in every language
// The last ones are the customer of the tests
const CODES = "[A-Z]+-?\\d+|\\+962[\\dX ]+|www\\.\\S+|\\S+@\\S+|Ahmad|Test|\\bAT\\b|Street";

const OTHER_WORDS = { ar: /[A-Za-z]{2,}/, en: /[\u0600-\u06FF]/ };

// These are the same in every language: emails, links, codes, and
// what people write. The language names help people find their language.
const SAME_IN_ALL = [
    "script", "style", "bdi", ".language-button", "option[lang]"
];

// skip: more elements that are not checked in this test
export function findOtherWords(page, language, skip = []) {

    const { source } = OTHER_WORDS[language];
    const skipped = [...SAME_IN_ALL, ...skip].join();

    return page.evaluate(function ({ source, codes, skipped }) {

        const otherWord = new RegExp(source);
        const code = new RegExp(codes, "g");
        const found = [];

        document.querySelectorAll("title, body, body *").forEach(function (element) {

            if (element.closest(skipped)) {
                return;
            }

            const ownText = [...element.childNodes]
                .filter(node => node.nodeType === Node.TEXT_NODE)
                .map(node => node.data);

            const attributes = ["placeholder", "aria-label", "alt", "title"]
                .map(name => element.getAttribute(name) ?? "");

            [...ownText, ...attributes]
                .filter(text => otherWord.test(text.replace(code, "")))
                .forEach(text => found.push(text.trim()));
        });

        return [...new Set(found)];
    }, { source, codes: CODES, skipped });
}
