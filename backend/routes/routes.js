const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { verify_token } = require("../middleware/auth");
const { customAlphabet } = require("nanoid");
const { createPayment } = require("../helper/paymentgateway");
const { ensureMemberForUser, updateMembershipFromOrder } = require("../helper/membership");

const passport = require("passport"); 
//buat jadi object, soalnya kita akan pakai di banyak fungsi nantinya
const User = require("../models/User");
const Member = require("../models/Member");
// 1. Schema & Model
const products_schema = new mongoose.Schema({
    id: String, 
    artist: String,
    title: String,
    cover: String,
    price: Number,
    hot: Boolean,
    category_name: String,
    bestSeller: Boolean
});

const category_schema = new mongoose.Schema({
    name: String,
    imageBanner: String
});

const song_schema = new mongoose.Schema({
    title: String,
    album_id: String
});

const payment_info = new mongoose.Schema({
    bank_code : String, 
    account_number: String, 
    account_name: String,
    method: String,
    qr_id: String,
    qr_string: String,
    charge_id: String,
    reference_id: String,
    checkout_url: String,
    deeplink_url: String,
    amount: Number,
    expected_amount: Number,
    expiration_date: Date,
},
{
    _id: false 
});

const order_schema = new mongoose.Schema({
    order_id: { type: String, index: true, unique: true},
    user_id: String,
    items: [
        {
            item_type: { type: String, enum: ["product", "membership"], default: "product" },
            product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
            title: String,
            subtitle: String,
            quantity: Number,
            price: Number,
            total: Number,
        },
    ],
    total_price: Number,
    payment_info: payment_info,
    status: { type: String, default: "Pending" },
    created: { type: Date, default: Date.now },
});

const generate_id = customAlphabet('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 11);

const Product = mongoose.model('Product', products_schema, "products");
const Category = mongoose.model('Category', category_schema, "categories");
const Song = mongoose.model('Song', song_schema, "songs");
const Order = mongoose.model('Order', order_schema, "orders");

router.get('/me', verify_token, async (req, res) => {
    try {
        const user = await User.findById(req.user.id, { password: 0, refresh_token: 0 });
        if (!user) return res.status(404).json({ message: "User tidak ditemukan" });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: "Gagal mengambil data user", error: error.message });
    }
});

router.get('/member', verify_token, async (req, res) => {
    try {
        const member = await Member.findOne({ user_id: req.user.id });
        if (!member) return res.status(404).json({ message: "Data member tidak ditemukan" });
        res.json(member);
    } catch (error) {
        res.status(500).json({ message: "Gagal mengambil data member", error: error.message });
    }
});

router.post('/member/cancel', verify_token, async (req, res) => {
    try {
        const member = await Member.findOneAndUpdate(
            { user_id: req.user.id },
            { $set: { status: "cancelled", updated_at: new Date() } },
            { new: true }
        );
        if (!member) return res.status(404).json({ message: "Data member tidak ditemukan" });
        res.json({ message: "Membership dibatalkan", member });
    } catch (error) {
        res.status(500).json({ message: "Gagal membatalkan membership", error: error.message });
    }
});

router.get('/products', async (req, res) => {
    try {
        const { category, search } = req.query;
        let query = {};
        if (category && category.trim() !== ""){
            query.category_name = category
        }

        if (search){
            query.title = { $regex: search, $options: 'i' }
        }
        //nanti si category yang ada di paramter url akan menjadi query yang kemudian akan di cocokin
        //sama nama category di db, kalau ada nanti dia cariin datanya
        const all_product = await Product.find(query).sort({ bestSeller: -1});
        //biar nanti yang best seller tetap di paling kiri 
        res.json(all_product);
    } catch (error) {
        res.status(500).json({ message: "Gagal mengambil data album", error : error.message });
    }
});

router.get('/categories', async (req, res) => {
    try {
        const all_genre = await Category.find();
        res.json(all_genre);
    } catch (error) {
        res.status(500).json({ message: "Gagal mengambil data kategori", error : error.message});
    }
});

router.get('/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findById(id);

        if(!product){
            return res.status(404).json({ 
                message: "Gagal mengambil data detail produk" 
            });
        }

        res.json(product);
    } catch (error) {
        res.status(500).json({
            message: "Gagal mengambil detail produk",
            error: error.message
        });
    }
});

router.get('/products/:id/songs', async (req, res) => {
    try {
        const { id } = req.params;
        const lagu_album = await Song.find({ album_id: id});
        res.json(lagu_album);
    } catch (error) {
        res.status(500).json({
            message: "Gagal mengambil list album", 
            error: error.message
        });
    }
});

router.get('/orders', verify_token, async (req, res) => {
    try {
        const orders = await Order.find({ user_id: req.user.id })
            .populate('items.product_id', 'title artist cover price')
            .sort({ created: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: "Gagal mengambil daftar order", error: error.message });
    }
});

router.delete('/orders/:order_id', verify_token, async (req, res) => {
    try {
        const deleted = await Order.findOneAndDelete({
            order_id: req.params.order_id,
            user_id: req.user.id
        });
        if (!deleted) {
            return res.status(404).json({ message: "Order tidak ditemukan" });
        }
        res.json({ message: "Order berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: "Gagal menghapus order", error: error.message });
    }
});

router.post('/orders', verify_token, async (req, res) => {
    try {
        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0){
            return res.status(400).json({message: "Barang tidak boleh kosong"})
        }

        const membershipItems = items.filter((item) => item.item_type === "membership");
        if (membershipItems.length > 0) {
            if (items.length !== 1) {
                return res.status(400).json({ message: "Membership order harus berisi satu item" });
            }
            const quantity = 1;
            const total = 149000;
            const order_id = `ORD-${generate_id()}`;
            const new_order = new Order({
                order_id,
                user_id: req.user.id,
                items: [{
                    item_type: "membership",
                    product_id: null,
                    title: "Classic Vinyl Club",
                    subtitle: "Official Pass • 12 Months",
                    quantity,
                    price: 149000,
                    total,
                }],
                total_price: total,
                payment_info: null
            });
            await new_order.save();
            const member = await ensureMemberForUser(req.user.id);
            return res.status(200).json({
                message: "Order membership berhasil dibuat",
                order_id,
                total_price: total,
                payment_info: new_order.payment_info,
                member_id: member.member_id
            });
        }

        const product_id = items.map((item) => item.product_id);
        const product_Name = await Product.find({ _id: { $in: product_id }});
        const productMap = new Map(product_Name.map((p) => [String(p._id), p]));

        const order_item = [];

        for (const item of items){
            const product = productMap.get(String(item.product_id));
            if(!product){
                return res.status(404).json({
                    message: "Barang tidak di temukan"
                });
            }
            const quantity = Math.max(1, Number(item.quantity) || 1);
            const total = product.price * quantity;

            order_item.push({
                product_id: product._id,
                quantity,
                price: product.price,
                total
            });

        }
    
        //0 itu nilai awal, reduce itu fungsi bawaan untuk menyimpulkan nilai dari array
        const final_price = order_item.reduce((sum, item) => sum + item.total, 0);
        const order_id = `ORD-${generate_id()}`;

        const new_order = new Order({
            order_id,
            user_id: req.user.id,
            items: order_item,
            total_price: final_price,
            payment_info: null
        });
        
        await new_order.save();

        res.status(200).json({
            message: "Order berhasil di buat",
            order_id: order_id,
            total_price: final_price,
            payment_info: new_order.payment_info
        });

    } catch (error) {
        res.status(500).json({ message: "Gagal order", error: error.message });
    }
});

function verifyXenditToken(req, res, next) {
    const callbacktoken = req.headers["x-callback-token"];
    const envToken = process.env.XENDIT_CALLBACK_TOKEN;

    if (!envToken || callbacktoken?.trim() !== envToken.trim()) {
        return res.status(401).json({ message: "Token webhook tidak valid" });
    }
    next();
}

router.post('/webhooks/xendit', verifyXenditToken, async (req, res) => {
    try {
        const body = req.body || {};
        const data = body.data || body;

        const rawStatus = String(body.status || data.status || "").toUpperCase();

        const orderId =
            body.external_id ||
            body.reference_id ||
            data.reference_id ||
            data.external_id ||
            data.metadata?.external_id;

        const receivedAmount =
            body.paid_amount ??
            body.amount ??
            data.capture_amount ??
            data.charge_amount ??
            data.paid_amount ??
            data.amount;

        if (!orderId || !rawStatus) {
            return res.status(400).json({ message: "Payload tidak lengkap" });
        }

        const order = await Order.findOne({ order_id: orderId });

        if (!order) {
            return res.status(404).json({ message: "Order tidak ditemukan" });
        }

        if (order.status === "Paid") {
            await updateMembershipFromOrder(order, "active");
            return res.status(200).json({
                message: "Order sudah Paid sebelumnya",
                order_id: order.order_id,
                status: order.status
            });
        }

        const expectedAmount = Number(order.payment_info?.expected_amount ?? order.total_price);

        if (["PAID", "SETTLED", "SUCCEEDED", "COMPLETED"].includes(rawStatus)) {
            if (receivedAmount === undefined || Number(receivedAmount) !== expectedAmount) {
                return res.status(400).json({
                    message: "Nominal pembayaran tidak sesuai dengan total tagihan",
                    expected_amount: expectedAmount,
                    received_amount: receivedAmount,
                });
            }

            order.status = "Paid";
            await order.save();
            await updateMembershipFromOrder(order, "active");
        } else if (["EXPIRED", "FAILED", "VOIDED"].includes(rawStatus)) {
            order.status = rawStatus === "EXPIRED" ? "Expired" : "Failed";
            await order.save();
            await updateMembershipFromOrder(order, rawStatus === "EXPIRED" ? "expired" : "cancelled");
        }

        return res.status(200).json({
            message: "Webhook diterima dan status order diperbarui",
            order_id: order.order_id,
            status: order.status
        });
    } catch (error) {
        return res.status(500).json({
            message: "Gagal memproses webhook",
            error: error.message
        });
    }
});

router.get('/orders/unread-count', verify_token, async (req, res) => {
    try {
        const user = await User.findById(req.user.id, { last_seen_orders_at: 1 });

        if (!user) return res.status(404).json({ count: 0 });
        const filter = { user_id: req.user.id };

        if (user.last_seen_orders_at) {
            filter.created = { $gt: user.last_seen_orders_at };
        }

        const count = await Order.countDocuments(filter);
        res.json({ count });
    } catch (error) {
        res.status(500).json({ message: "Gagal menghitung order baru", error: error.message });
    }
})

router.get('/orders/mark-seen', verify_token, async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user.id,   {
            $set: { last_seen_orders_at: new Date() }
        });
        res.json({ message: "Order sudah ditandai terbaca" });
    } catch (error) {
        res.status(500).json({ message: "Gagal memperbarui status baca", error: error.message });
    }
});

router.get('/orders/:order_id/status', verify_token, async (req, res) => {
    try{
        const order = await Order.findOne(
            { order_id: req.params.order_id, user_id: req.user.id }, 
            { status: 1, _id: 0}
        );

        if (!order) {
            return res.status(404).json({ message: "Order tidak ditemukan" });
        }

        res.json({ status: order.status });
    } catch (error) {
        res.status(500).json({ message: "Gagal mengecek status", error: error.message });
    }
})

router.get('/orders/:order_id', verify_token, async (req, res) => {
    try{
        const { order_id } = req.params;

        const order = await Order.findOne({ order_id, user_id: req.user.id }).populate(
            'items.product_id',
            'title artist cover price'
        );

        if(!order){
            return res.status(404).json({message: "Order tidak ditemukan"});
        }

        res.json(order);
    } catch (error){
        res.status(500).json({
            message: "gagal mengambil detail order", error: error.message
        });
    }
});

router.post('/orders/:order_id/pay-bca', verify_token, async (req, res) => {
    try {
        const { order_id } = req.params;
        const { customer_name } = req.body || {};

        const order = await Order.findOne({ order_id, user_id: req.user.id });
        if(!order){
            return res.status(404).json({message: "Order tidak ditemukan"});
        }

        if (order.status !== "Pending") {
            return res.status(400).json({
                message: order.status === "Paid"
                    ? "Order sudah dibayar"
                    : `Order tidak dapat dibayar (status: ${order.status})`,
                order_id: order.order_id,
                status: order.status
            });
        }

        if(order.payment_info?.account_number){
            return res.status(200).json({
                message: "VA BCA sudah tersedia",
                order_id: order.order_id,
                total_price: order.total_price,
                payment_info: order.payment_info,
                status: order.status
            });
        }

        const payment_info = await createPayment("BCA", {
            external_id: order.order_id,
            name: customer_name || "Customer CVS",
            expected_amount: Number(order.total_price)
        });

        order.payment_info = payment_info;
        await order.save();

        return res.status(200).json({
            message: "VA BCA berhasil dibuat",
            order_id: order.order_id,
            total_price: order.total_price,
            payment_info: order.payment_info,
            status: order.status
        });
    } catch (error){
        return res.status(500).json({
            message: "Gagal membuat VA BCA",
            error: error.message
        });
    }
});

router.post('/orders/:order_id/pay-qris', verify_token, async (req, res) => {
    try {
        const { order_id } = req.params;

        const order = await Order.findOne({ order_id, user_id: req.user.id });
        if (!order) {
            return res.status(404).json({ message: "Order tidak ditemukan" });
        }

        if (order.status !== "Pending") {
            return res.status(400).json({
                message: order.status === "Paid"
                    ? "Order sudah dibayar"
                    : `Order tidak dapat dibayar (status: ${order.status})`,
                order_id: order.order_id,
                status: order.status
            });
        }

        // Pakai ulang QRIS yang masih aktif jika sudah pernah dibuat
        const existingExp = order.payment_info?.expiration_date
            ? new Date(order.payment_info.expiration_date).getTime()
            : 0;

        if (order.payment_info?.qr_string && existingExp > Date.now()) {
            return res.status(200).json({
                message: "QRIS masih aktif",
                order_id: order.order_id,
                total_price: order.total_price,
                payment_info: order.payment_info,
                status: order.status
            });
        }

        const payment_info = await createPayment("QRIS", {
            external_id: order.order_id,
            amount: Number(order.total_price)
        });

        order.payment_info = payment_info;
        await order.save();

        return res.status(200).json({
            message: "QRIS berhasil dibuat",
            order_id: order.order_id,
            total_price: order.total_price,
            payment_info: order.payment_info,
            status: order.status
        });
    } catch (error) {
        const xenditError = error.response?.data;
        console.error("Gagal membuat QRIS:", xenditError || error.message);

        return res.status(500).json({
            message: "Gagal membuat QRIS",
            error: xenditError?.message || error.message,
            details: xenditError
        });
    }
});

router.post('/orders/:order_id/pay-gopay', verify_token, async (req, res) => {
    try {
        const { order_id } = req.params;
        const order = await Order.findOne({ order_id, user_id: req.user.id });

        if(!order){
            return res.status(404).json({ message: "Order tidak ditemukan" });
        }

        if (order.status !== "Pending") {
            return res.status(400).json({
                message: order.status === "Paid"
                    ? "Order sudah dibayar"
                    : `Order tidak dapat dibayar (status: ${order.status})`,
                order_id: order.order_id,
                status: order.status
            });
        }

        const existingExp = order.payment_info?.expiration_date
            ? new Date(order.payment_info.expiration_date).getTime()
            : 0;

        const hasActiveGoPay =
            order.payment_info?.method === "GOPAY" &&
            (order.payment_info?.checkout_url || order.payment_info?.deeplink_url) &&
            existingExp > Date.now();

        if (hasActiveGoPay) {
            return res.status(200).json({
                message: "Pembayaran GoPay masih aktif",
                order_id: order.order_id,
                total_price: order.total_price,
                payment_info: order.payment_info,
                status: order.status
            });
        }

        const firstProductId = order.items?.[0]?.product_id
            ? String(order.items[0].product_id)
            : (order.items?.[0]?.item_type === "membership" ? "membership" : null);

        const payment_info = await createPayment("GOPAY", {
            external_id: order.order_id,
            amount: Number(order.total_price),
            product_id: firstProductId
        });

        order.payment_info = payment_info;
        await order.save();

        return res.status(200).json({
            message: "Pembayaran GoPay berhasil dibuat",
            order_id: order.order_id,
            total_price: order.total_price,
            payment_info: order.payment_info,
            status: order.status
        });
    } catch (error) {
        const xenditError = error.response?.data;
        console.error("Gagal membuat pembayaran GoPay:", xenditError || error.message);

        return res.status(500).json({
            message: "Gagal membuat pembayaran GoPay",
            error: xenditError?.message || error.message,
            details: xenditError
        });
    }
})

router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const userExist = await User.findOne({email});
        if(userExist){
            return res.status(400).json({ message: "Email sudah terdaftar" });
        }
        const salt = await bcrypt.genSalt(10);
        const hashed_password = await bcrypt.hash(password, salt);

        const new_user = new User({ name, email, password: hashed_password });
        await new_user.save();
        res.status(201).json({ message: "Pendaftaran Berhasil" });
    } catch (error) {
        res.status(500).json({ message: "Gagal mendaftar", error: error.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if(!user){
            return res.status(404).json({ message: "email belum terdaftar" });
        }
        
        const ismatch = await bcrypt.compare(password, user.password);
        if(!ismatch){
            return res.status(400).json({ message: "Password belum sesuai"});
        }

        const access_token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "15m"}   
        );

        const refresh_token = jwt.sign(
          { id: user._id },
          process.env.JWT_REFRESH_SECRET, 
          { expiresIn: "7d"}
        );

        user.refresh_token = refresh_token;
        await user.save();
        //buat update ke db
        
        res.status(200).json({ 
            message: "Login Berhasil", 
            refresh_token: refresh_token,
            access_token: access_token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Gagal login", error: error.message });
    }
    
});
router.post('/logout', async (req, res) => {
    try {
        const { refresh_token } = req.body;
        if(!refresh_token) {
            return res.status(400).json({ message: "Refresh token tidak di temukan" });
        }
        
        await User.updateOne({ refresh_token: refresh_token }, { $set: { refresh_token: null}});
        res.status(200).json({ message: "Log out berhasil" });
    } catch (error) {
        res.status(500).json({ message: "Gagal Log out", error: error.message });
    }
});

router.post('/refresh-token', async (req, res) => {
    try {
        const { refresh_token } = req.body;
        if (!refresh_token) return res.status(401).json({ message: "Refresh token tidak ada"});
        
        const user = await User.findOne({ refresh_token: refresh_token});
        if(!user) return res.status(403).json({message: "Refresh token tidak valid, silahkan login"});

        jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET, (err) => {
            if (err) return res.status(403).json({ message: "Refresh token kadarluasa" });

            const newaccesstoken = jwt.sign(
                { id: user._id },
                process.env.JWT_SECRET,
                { expiresIn: "15m" }
            );

            res.status(200).json({ access_token: newaccesstoken });
        });
    } catch (error) {
        res.status(500).json({ message: "Gagal refresh token", error: error.message });
    }
});

router.get("/auth/google", passport.authenticate("google", {scope: ["profile", "email"]}));

router.get("/auth/google/callback", passport.authenticate("google", {session:false, failureRedirect: "http://localhost:5173/Login"}), 
    async (req, res) => {
        try {
            const user = req.user;

            const access_token = jwt.sign(
               { id: user._id },
               process.env.JWT_SECRET,
               { expiresIn: "15m" }
            );

             const refresh_token = jwt.sign(
               { id: user._id },
               process.env.JWT_REFRESH_SECRET,
               { expiresIn: "7d" }
            );

            user.refresh_token = refresh_token;
            await user.save();

            res.redirect(`http://localhost:5173/Home?token=${access_token}&refresh=${refresh_token}`);
        } catch {
            res.redirect("http://localhost:5173/Login?error=server");
        }
    }
);

module.exports = router;
