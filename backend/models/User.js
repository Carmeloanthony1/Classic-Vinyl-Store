const mongoose = require("mongoose");

const user_schema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    refresh_token: String,
    member_id: { type: String, default: null, index: true },
    last_seen_orders_at: { type: Date, default: null }
});

module.exports = mongoose.model('User', user_schema, "users");
