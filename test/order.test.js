import test, { mock } from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';
import { find } from '../backend/models/User';

const require = createRequire(import.meta.url);
const routeModule = require('../backend/routes/routes');
const mongoose = require('mongoose');
const membershipHelper = require('../backend/helper/membership');

const { router, Order } = routeModule;
const Product = mongoose.model('Product');

function getOrderHandler() {
  const layer = router.stack.find(
    (item) =>
      item.route && //mastiin bukan middleware biasa, tapi route sungguhan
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
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

const orderHandler = getOrderHandler();

test('400 jika items kosong atau bukan array', async () => {
  for (const invalidItems of [[], null, undefined, 'not-array', 99]) {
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

test('400, jika order membership lebih dari 1 item', async () => {
  const req = {
    user: { id: 'user-123' },
    body: {
      items: [
        { items_type: 'membership', quantity: 1 },
        {
          items_type: 'product',
          product_id: '65f000000000000000000001',
          quantity: 1,
        },
      ],
    },
  };
  const res = createMockResponse();
  await orderHandler(req, res);

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, {
    message: 'Membership order harus berisi satu item',
  });
});

test('200, order membership 1 item di kunci dengan hargfa 149000', async (t) => {
  const saveMock = mock.method(Order.prototype, 'save', async function () {
    return this;
  });

  const memberMock = mock.method(
    membershipHelper,
    'ensureMemberForUser',
    async () => ({ member_id: 'MEM-ABC12345678' })
  );

  t.after(() => {
    saveMock.mock.restore();
    memberMock.mock.restore();
  });

  const req = {
    user: { id: 'user-123' },
    body: {
      items: [
        {
          item_type: 'membership',
          price: 500, // harga dari client harus diabaikan
          quantity: 5,
        },
      ],
    },
  };

  const res = createMockResponse();

  await orderHandler(req, res);

  assert.equal(memberMock.mock.callCount(), 1);
  assert.equal(saveMock.mock.callCount(), 1);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.total_price, 149000);
  assert.equal(res.body.member_id, 'MEM-ABC12345678');
});

test('404, jika produk tidak di temukan di Database', async (t) => {
    const findMock = mock.method(Product, 'find', async() => []);

    t.after(() => {
        findMock.mock.restore();
    });

    const req = {
        user: { id: 'user-123' },
        body: { 
            items: [{ product_id: '65f000000000000000000099', quantity: 1 }],
        },
    };

    const res = createMockResponse();
    await orderHandler(req, res);

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, { message: 'Barang tidak di temukan' });
});

test('200, quantity 0/negatif/string kosong dipaksa minimal 1 dan total_price dari Database', async (t) => {
    const dbPrice =  75000;
    const product_id = "65f000000000000000000001";

    const findMock = mock.method(Product, 'find', async () => [
        { _id: product_id, price: dbPrice },
    ]);

    const saveMock = mock.method(Order.prototype, 'save', async function () {
        return this;
    });

    t.after(() => {
        findMock.mock.restore();
        saveMock.mock.restore();
    });

    for (const badQty of [0, -3, '', Number.NaN]) {
    const req = {
      user: { id: 'user-123' },
      body: {
        items: [
          {
            product_id: prodId,
            price: 1, // diabaikan, pakai harga dari DB
            quantity: badQty,
          },
        ],
      },
    };
    const res = createMockResponse();

    await orderHandler(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.total_price, dbPrice * 1);
  }
});