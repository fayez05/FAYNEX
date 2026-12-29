/* ==================================================
   COMMON PASSWORDS
   The first ones that a program tries.
================================================== */

const COMMON_WORDS = new Set([
    "password", "passwort", "passw", "pass", "qwerty", "qwertyuiop", "qwertyui", "asdfghjkl", "asdfgh", "zxcvbnm",
    "qazwsx", "qazwsxedc", "abc", "abcd", "abcdef", "abcdefg", "abcdefgh", "iloveyou", "ilovey", "welcome", "letmein",
    "admin", "administrator", "root", "user", "login", "master", "monkey", "dragon", "football", "baseball", "soccer",
    "basketball", "superman", "batman", "pokemon", "sunshine", "princess", "shadow", "michael", "jennifer", "jordan",
    "charlie", "computer", "internet", "whatever", "trustno", "starwars", "freedom", "secret", "samsung", "iphone",
    "google", "facebook", "chocolate", "butterfly", "liverpool", "barcelona", "realmadrid", "mohammed", "mohammad",
    "muhammad", "ahmad", "ahmed", "amman", "test", "testtest", "changeme", "default", "faynex"
]);

const NUMBERS = "01234567890123456789";
const REVERSED_NUMBERS = [...NUMBERS].reverse().join("");

// "p@ssw0rd" is the same as "password"
const SAME_LETTERS = { "@": "a", 4: "a", 3: "e", 1: "i", "!": "i", 0: "o", $: "s", 5: "s" };

const readLetters = text => text.replace(/[@431!0$5]/g, character => SAME_LETTERS[character]);

export function isCommonPassword(password) {

    const text = password.toLowerCase();

    // "Password123!" is only a word with an end
    const word = text.replace(/[^a-z]+$/, "");

    return /^(.{1,4})\1+$/.test(text)
        || NUMBERS.includes(text)
        || REVERSED_NUMBERS.includes(text)
        || [text, word].some(value => COMMON_WORDS.has(value) || COMMON_WORDS.has(readLetters(value)));
}
