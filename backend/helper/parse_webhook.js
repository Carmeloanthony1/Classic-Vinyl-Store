const PAID_STATUS = ["PAID", "SUCCEEDED", "COMPLETED"];
const EXPIRED_STATUSES = ["EXPIRED", "FAILED"];

function parse_webhook(body = {}){
    const payload = body.data || body;

    const orderdata = payload.external_id || payload.reference_id || body.external_id || body.reference_id;

    const rawstatus = String(payload.status || body.status || "").toUpperCase();

    let normalizedstatus = null;
    if(PAID_STATUS.includes(rawstatus)){
        normalizedstatus = "Paid";
    } else if (EXPIRED_STATUSES.includes(rawstatus)){
        normalizedstatus = "Expired";
    }

    return { orderdata, normalizedstatus, rawstatus };
}

module.exports = { parse_webhook };