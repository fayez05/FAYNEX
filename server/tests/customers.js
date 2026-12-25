/* Steps that more than one API test needs */

import request from "supertest";
import { app } from "../src/app.js";

export const customer = {
    firstName: "Ahmad",
    lastName: "Test",
    email: "test@example.com",
    phone: "0791234567",
    password: "Test-password-1"
};

export async function logIn({ email, password } = customer) {

    // The agent keeps the cookie, like a browser
    const browser = request.agent(app);

    await browser.post("/api/auth/login").send({ email, password }).expect(200);

    return browser;
}

export async function createCustomer(changes) {

    const newCustomer = { ...customer, ...changes };

    await request(app).post("/api/auth/register").send(newCustomer).expect(201);

    return logIn(newCustomer);
}
