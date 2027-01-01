const axios = require('axios');

function basic_auth_header() {
  const secretkey = process.env.XENDIT_KEY;
  if (!secretkey) {
    throw new Error('secretkey belum terdaftar di .env');
  }
  const encoded = Buffer.from(`${secretkey}:`).toString('base64');
  return `Basic ${encoded}`;
}
const baseUrl = 'http://localhost:5173';

async function BCAcreate_VA({ external_id, name, expected_amount }) {
  const expirationDate = new Date(
    Date.now() + 24 * 60 * 60 * 1000
  ).toISOString();

  const { data } = await axios.post(
    'https://api.xendit.co/callback_virtual_accounts',
    {
      external_id,
      bank_code: 'BCA',
      name,
      is_closed: true,
      is_single_use: true,
      expected_amount,
      expiration_date: expirationDate,
    },
    {
      headers: {
        Authorization: basic_auth_header(),
        'Content-Type': 'application/json',
      },
    }
  );

  return {
    bank_code: data.bank_code,
    account_number: data.account_number,
    account_name: data.name,
    expected_amount: data.expected_amount,
    expiration_date: data.expiration_date,
  };
}

async function createQRIS({ external_id, amount }) {
  // Durasi QRIS 5 menit sesuai rencana
  const expirationDate = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  const { data } = await axios.post(
    'https://api.xendit.co/qr_codes',
    {
      reference_id: external_id,
      type: 'DYNAMIC',
      currency: 'IDR',
      amount: Number(amount),
      expiration_date: expirationDate,
    },
    {
      headers: {
        Authorization: basic_auth_header(),
        'Content-Type': 'application/json',
        'api-version': '2022-07-31',
      },
    }
  );

  return {
    method: 'QRIS',
    qr_id: data.id,
    reference_id: data.reference_id,
    qr_string: data.qr_string,
    amount: data.amount,
    expected_amount: data.amount,
    expiration_date: data.expiration_date || expirationDate,
  };
}

async function createGopay({ external_id, amount, product_id }) {
  const expirationDate = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  const numericAmount = Number(amount);

  const paymentPageUrl = product_id
    ? `${baseUrl}/Payment/${product_id}/${external_id}`
    : `${baseUrl}/`;

  const payload = {
    reference_id: external_id,
    currency: 'IDR',
    amount: numericAmount,
    checkout_method: 'ONE_TIME_PAYMENT',
    channel_code: 'GOPAY',
    channel_properties: {
      success_redirect_url: `${baseUrl}/payment-paid/${external_id}`,
      failure_redirect_url: paymentPageUrl,
      cancel_redirect_url: paymentPageUrl,
    },
    metadata: {
      external_id,
    },
  };

  const { data } = await axios.post(
    'https://api.xendit.co/ewallets/charges',
    payload,
    {
      headers: {
        Authorization: basic_auth_header(),
        'Content-Type': 'application/json',
      },
    }
  );

  const actions = data.actions || {};
  const checkoutUrl =
    actions.desktop_web_checkout_url ||
    actions.mobile_web_checkout_url ||
    actions.mobile_deeplink_checkout_url ||
    null;

  return {
    method: 'GOPAY',
    charge_id: data.id,
    reference_id: data.reference_id || external_id,
    checkout_url: checkoutUrl,
    deeplink_url: actions.mobile_deeplink_checkout_url || null,
    amount: data.charge_amount ?? numericAmount,
    expected_amount: data.charge_amount ?? numericAmount,
    expiration_date: data.expiration_date || expirationDate,
  };
}

const PAYMENT_HANDLER = {
  BCA: BCAcreate_VA,
  QRIS: createQRIS,
  GOPAY: createGopay,
};

async function createPayment(method, payload) {
  const normalizedMethod = String(method || 'BCA').toUpperCase();
  const handler = PAYMENT_HANDLER[normalizedMethod];

  if (!handler) {
    throw new Error(
      `Metode pembayaran '${method}' belum didukung (gunakan BCA/QRIS)`
    );
  }

  return await handler(payload);
}

module.exports = { BCAcreate_VA, createQRIS, createPayment, createGopay };
