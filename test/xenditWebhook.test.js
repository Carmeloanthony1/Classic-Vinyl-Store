import test, { mock } from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';
import { error } from 'node:console';

const require = createRequire(import.meta.url);
const routeModule = require('../backend/routes/routes.js');
const router = routeModule.router;

const order_schema = new mongoose.Schema({
  order_id: { type: String, index: true, unique: true },
  user_id: String,
  items: [
    {
      item_type: {
        type: String,
        enum: ['product', 'membership'],
        default: 'product',
      },
      product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        default: null,
      },
      title: String,
      subtitle: String,
      quantity: Number,
      price: Number,
      total: Number,
    },
  ],
  total_price: Number,
  payment_info: payment_info,
  status: { type: String, default: 'Pending' },
  created: { type: Date, default: Date.now },
});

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