/* ==================================================
   TOKENS
   Long random words, for the login cookie and the links
   in the emails. The database keeps only their hash, so
   nobody who reads it can use them.
================================================== */

import { createHash, randomBytes } from "node:crypto";

export function createToken() {
    return randomBytes(32).toString("base64url");
}

export function hashToken(token) {
    return createHash("sha256").update(token).digest("hex");
}
