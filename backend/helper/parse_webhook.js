function parse_webhook(body = {}){
    const payload = body.data || body;

    const orderdata = payload.external_id || payload.reference_id || body.external_id || body.reference_id;

    const status = String(payload.status || body.status || "").toUpperCase();

    return { orderdata, status };
}

module.exports = { parse_webhook };