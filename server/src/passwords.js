/* ==================================================
   PASSWORDS
   Only a salted scrypt hash is saved: "salt:hash".
   The password itself is never saved.
================================================== */

import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { config } from "./config.js";

const hashWithScrypt = promisify(scrypt);

const HASH_LENGTH = 64;
// Makes every guess slow (about 64 MB of memory for each one).
// The tests use a fast one, because they create many accounts.
const COST = config.NODE_ENV === "test" ? 2 ** 10 : 2 ** 16;
const SCRYPT_OPTIONS = { N: COST, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

export async function hashPassword(password) {

    // A random salt, so two equal passwords have different hashes
    const salt = randomBytes(16).toString("hex");
    const hash = await hashWithScrypt(password, salt, HASH_LENGTH, SCRYPT_OPTIONS);

    return `${salt}:${hash.toString("hex")}`;
}

async function matchesHash(password, passwordHash) {

    const [salt, savedHash] = passwordHash.split(":");
    const hash = await hashWithScrypt(password, salt, HASH_LENGTH, SCRYPT_OPTIONS);

    return timingSafeEqual(hash, Buffer.from(savedHash, "hex"));
}

// New passwords are saved without the spaces around them.
// An old one can have them, so it is also checked as it was written.
export async function isCorrectPassword(password, passwordHash) {

    const cleanPassword = password.trim();

    return await matchesHash(cleanPassword, passwordHash)
        || (cleanPassword !== password && await matchesHash(password, passwordHash));
}
