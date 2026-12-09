const axios = require("axios");

function basic_auth_header(){
    const secretkey = process.env.XENDIT_KEY;
    if(!secretkey){
        throw new Error("secretkey belum terdaftar di .env");
    }
    const encoded = Buffer.from(`${secretkey}:`).toString("base64");
    return `Basic ${encoded}`;
    //return dia sebagai basic Auth, soalnya Xendit itu pakai basic Auth 

    //aturan basic auth adalah username:password, tapi disini passwordnya kosong
}

async function BCAcreate_VA({ external_id, bank_code, name, expected_amount}){
    const secretkey = process.env.XENDIT_SECRET_KEY;
    const expirationDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const { data } = await axios.post(
        "https://api.xendit.co/callback_virtual_accounts",
        {
            external_id,
            bank_code: "BCA",
            name,
            is_closed:true,
            is_single_use:true, 
            expected_amount,
            expiration_date: expirationDate
        },
        {
            headers: {
                Authorization: basic_auth_header(),
                "Content-Type" : "application/json"
            }
        }
    );

    return {
        bank_code: data.bank_code,
        account_number: data.account_number,
        account_name: data.name,
        expected_amount: data.expected_amount,
        expiration_date: data.expiration_date
    };
}

async function createQRIS ({ external_id, amount}){
    const expirationDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const { data } = await axios.post(
        "https://api.xendit.co/qr_codes",
        {
            external_id,
            type: "DYNAMIC",
            currency: "IDR",
            amount: expected_amount,

            //dikemudian hari bikin jadi bisa banyak currency
            expiration_date: expirationDate
        },
        {
            headers: {
                Authorization: basic_auth_header(),
                "Content-Type": "application/json",
                "api-version": "2022-07-31"
            }
        }
    );

    return {
        method: "QRIS",
        qr_id: data.id,
        qr_string: data.qr_string,
        amount: data.amount,
        expiration_date: data.expirationDate
    };
}

const PAYMENT_HANDLER = {
    BCA: BCAcreate_VA,
    QRIS: createQRIS
};

async function createPayment(method, payload){
    const normalizedMethod = String(method || "BCA").toUpperCase();
    const handler = PAYMENT_HANDLER[normalizedMethod];

    if(!handler){
        throw new Error(`Metode pembayaran '${method}' belum didukung (gunakan BCA/QRIS)`);
    }

    return await handler(payload);
}

module.exports = { BCAcreate_VA, createQRIS, createPayment };
//fungsinya di export biar bisa di tangkep ke file lain
