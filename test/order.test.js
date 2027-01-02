import test, { mock } from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const routeModule = require('../backend/routes/routes');
const mongoose = require('mongoose');
const membershipHelper = require('../backend/helper/membership');

const { router, Order } = routeModule;
const Product = mongoose.model("Product");

function getOrderHandler(){
    const layer = router.stack.find(
        (item) => 
            item.route &&  //mastiin bukan middleware biasa, tapi route sungguhan
            item.route.path === '/orders' && //memastikan path yang di dapat adalah path yang di tulis
            item.route.methods.post //serta methods yang digunakan adalah post
    );
    if (!layer) {
        throw new Error('Route POST /orders tidak di temukan di router');
    }
    return layer.route.stack[layer.route.stack.length - 1].handle;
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

const orderHandler = getOrderHandler();

test('400 jika items kosong atau bukan array', async () => {
    for (const invalidItems of [[], null, undefined, 'not-array', 99]){
        const req = {
            user: { id: 'user-123' },
            body: { items: invalidItems },
        };
        const res = createMockResponse();
        await orderHandler(req, res);

        assert.equal(res.statusCode, 400);
        assert.deepEqual(res.body, { message: 'Barang tidak boleh kosong' });
    }
});

