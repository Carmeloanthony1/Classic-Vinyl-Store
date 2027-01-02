import test from 'node:test';
import assert from 'assert';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { verifyXenditToken } = require('../backend/routes/routes.js');

function createMockResponse() {
    return {
        statusCode : null, 
        body : null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
    };
};
//nanti response yang mau di ambil 

test("Status 401, jika XENDIT_CALLBACK_TOKEN kosong", () => {
    delete process.env.XENDIT_CALLBACK_TOKEN;
    let nextCalled = false;
    const res = createMockResponse();
    //delete xendit callback tokennya

    verifyXenditToken({ headers: {"x-callback-token" : "abc"} }, res, () => {
        nextCalled = true;
    });

    //-> misalnya masih ada, dia bakalan kasih true

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);

    //-> misalnya ngga ada, dia bakalan kasih sttatus code 401 dan false
});

test("Status 401, jika XENDIT_CALLBACK_TOKEN tidak sesuai sama di ENV", () => {
    process.env.XENDIT_CALLBACK_TOKEN = "abc";
    let nextCalled = false;
    const res = createMockResponse();

    verifyXenditToken({ headers: { "x-callback-token" : "token yang salah" }}, res, () => {
        nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
});

test("Status 200, jika XENDIT_CALLBACK_TOKEN sesuai dengan di ENV", () => {
    process.env.XENDIT_CALLBACK_TOKEN = "rahasia env";
    let nextCalled = false;
    const res = createMockResponse();

    verifyXenditToken({ headers: { "x-callback-token" : "rahasia env" }}, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(res.statusCode, null);
});