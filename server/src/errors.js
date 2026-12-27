/* ==================================================
   ERRORS
   Every error leaves the API in the same shape:
   { "error": { "code": "NOT_FOUND", "message": "...", "fields": {} } }
================================================== */

import { getRequestLanguage, t } from "./i18n.js";


/* ==================== Error With a Status ==================== */

export class ApiError extends Error {
    // name: a text of locales/. values: { count: 3 } for "{{count}}",
    // or a function that gets the language when a value needs it
    constructor(status, code, name, values, issues = []) {
        super(name);
        this.status = status;
        this.code = code;
        this.values = values;
        this.issues = issues;
    }
}


/* ==================== Check the Request Data ==================== */

// Returns the clean data, or stops with the list of wrong fields
export function validate(schema, data) {

    const result = schema.safeParse(data ?? {});

    if (!result.success) {
        // For Zod, the message is the name of the text. It knows the limits.
        const issues = result.error.issues.map(function ({ path, message, maximum }) {
            return { field: path[0], name: message, values: { maximum } };
        });

        // A wrong field is more useful than a rule about all of them
        const { name, values } = issues.find(issue => issue.field !== undefined) ?? issues[0];

        throw new ApiError(400, "INVALID_DATA", name, values, issues);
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
        throw new ApiError(400, "BAD_REQUEST", "errors.wrongRequest");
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
        return new ApiError(error.status, "BAD_REQUEST", "errors.wrongRequest");
    }

    // Anything else is a bug: keep the details in the server log only
    console.error(error);

    return new ApiError(500, "SERVER_ERROR", "errors.serverError");
}

// { status, answer }, in the language of the request
export function createErrorAnswer(error, req) {


    const { status, code, message: name, values, issues } = toApiError(error);
    const language = getRequestLanguage(req);

    // Zod has its own English text for a wrong type, which no customer should see
    const translate = (name, values) =>
        t(language, name, typeof values === "function" ? values(language) : values) ?? t(language, "errors.wrongData");

    // { phone: ["Please enter a valid phone number."] }
    const fields = {};

    issues.forEach(function ({ field, name, values }) {
        if (field !== undefined) {
            (fields[field] ??= []).push(translate(name, values));
        }
    });

    return {
        status,
        answer: { error: { code, message: translate(name, values), fields: issues.length > 0 ? fields : undefined } }
    };
}

// Express knows it is an error handler from its four parameters
export function handleErrors(error, req, res, next) {

    if (res.headersSent) {
        next(error);
        return;
    }

    const { status, answer } = createErrorAnswer(error, req);

    res.status(status).json(answer);
}
