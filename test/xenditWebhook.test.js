import test, { mock } from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const routeModule = require('../backend/routes/routes.js');
const { Order } = require('../backend/routes/routes.js');
const router = routeModule.router;

function getWebhookHandler(){
    const layer = router.stack.find(
        (item) => 
            item.route &&  //mastiin bukan middleware biasa, tapi route sungguhan
            item.route.path === '/webhooks/xendit' && //memastikan path yang di dapat adalah path yang di tulis
            item.route.methods.post //serta methods yang digunakan adalah post
    );
    if (!layer) {
        throw new Error('Route POST /webhooks/xendit tidak di temukan di router');
    }

    return layer.route.stack[layer.route.stack.length - 1].handle;
       /* 
        return ini gunanya adlah untuk ngambil logic nya, 
        saat kita ngoding kan router.post('/webhooks/xendit', verifyXenditToken, async (req, res) => {
        nah dia ngambil ini length nya adlah 2 karena ada si verify dan juga logicnya (async seterusnya)
        karena yang mau kita uji adlahh si logic, maka kita kurangi lengthnya (2) - 1, dapat 1, atau posisi 
        si logic nya itu.
        */
}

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

const webhookHandler = getWebhookHandler();

test('400, jika payload tidak ada OrderID', async () => {
    const req = { body : { status: "PAID" }};
    const res = createMockResponse();

    await webhookHandler(req, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { message : 'Payload tidak lengkap' });
});

test('404, jika orderID tidak di temukan', async (t) => {
    const findOneMock = mock.method(Order, 'findOne', () => null);
    t.after(() => findOneMock.mock.restore());

    const req = {
        body : {
            external_id: 'no-order-found',
            status: 'PAID',
            paid_amount: 1000000,
        },
    };

    const res = createMockResponse();
    await webhookHandler(req, res);

    assert.equal(findOneMock.mock.callCount(), 1);
    //dia cari 1 yang sesuai
    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, { message: 'Order tidak ditemukan' });   
    //pakai .deepEqual saat anda perlu memasukan parameter terkhusus yang perlu detail
});