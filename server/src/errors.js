/* ==================================================
   ERRORS
   Every error leaves the API in the same shape:
   { "error": { "code": "NOT_FOUND", "message": "...", "fields": {} } }
================================================== */

import { z } from "zod";


/* ==================== Error With a Status ==================== */

export class ApiError extends Error {
    constructor(status, code, message, fields) {
        super(message);
        this.status = status;
        this.code = code;
        this.fields = fields;
    }
}


/* ==================== Check the Request Data ==================== */

// Returns the clean data, or stops with the list of wrong fields
export function validate(schema, data) {

    const result = schema.safeParse(data ?? {});

    if (!result.success) {
        const { fieldErrors, formErrors } = z.flattenError(result.error);
        const firstMessage = Object.values(fieldErrors).flat()[0] ?? formErrors[0];

        throw new ApiError(400, "INVALID_DATA", firstMessage ?? "The data is not valid.", fieldErrors);
    }

    return result.data;
}


// PostgreSQL cannot save the character with the code 0. No real visitor
// sends it, so it is a wrong request and not an error of the server.
// For express.json(), which calls it with every value
export function checkJsonValue(key, value) {

    // Express answers it like any other JSON that cannot be read
    if (typeof value === "string" && value.includes("\0")) {
        throw new SyntaxError("Zero byte in the JSON");
    }

    return value;
}

export function checkAddress(req, res, next) {

    if (req.url.includes("%00")) {
        throw new ApiError(400, "BAD_REQUEST", "The request is not valid.");
    }

    next();
}


/* ==================== Send the Error ==================== */

function toApiError(error) {

    if (error instanceof ApiError) {
        return error;
    }

    // Errors from Express itself, like JSON that cannot be read
    if (error.status >= 400 && error.status < 500) {
        return new ApiError(error.status, "BAD_REQUEST", "The request is not valid.");
    }

    // Anything else is a bug: keep the details in the server log only
    console.error(error);

    return new ApiError(500, "SERVER_ERROR", "Something went wrong. Please try again.");
}

// Express knows it is an error handler from its four parameters
export function handleErrors(error, req, res, next) {

    if (res.headersSent) {
        next(error);
        return;
    }

    const { status, code, message, fields } = toApiError(error);

    res.status(status).json({ error: { code, message, fields } });
}
