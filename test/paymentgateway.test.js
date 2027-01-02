import test, { mock } from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const axios = require('axios');
const { 
    createPayment, 
    BCAcreate_VA, 
    createQRIS, 
    createGopay
} = require('../backend/helper/paymentgateway');

function withEnvkey(keyValue, fn) {
    const prevKey = process.env.XENDIT_KEY;
    if(keyValue === undefined){
        delete process.env.XENDIT_KEY;
    } else {
        process.env.XENDIT_KEY = keyValue;
    }
    /*
    disini kita backup nilai key nya terlebih dahulu, 
    lalu kalau nilai keyValue === kosong, maka kita delete xendit_iey nya
    kalau ada, kita balikin/samain
    */
    const restore = () => {
        if (prevKey === undefined){
            delete process.env.XENDIT_KEY;
        } else {
            process.env.XENDIT_KEY = keyValue;
        }
    };

    /*
    disini kita balikinnya, semisal prevkeynya ngga ada atau patokan utamanya
    maka xendit_key nya juga ngga ada. 
    kalau ada, masuk ke else dimana bakalan di samain
    */
    try {
        const out = fn();
        //fn itu argument ke 2 atau isi dari payload nya nanti 
        if(out && typeof out.finally === 'function'){
            return out.finally(restore);
        }
        restore();
        return out;
    } catch (err){
        restore();
        throw err;
    }
}
