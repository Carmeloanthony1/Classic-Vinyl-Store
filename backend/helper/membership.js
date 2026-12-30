const { customAlphabet } = require("nanoid");
const User = require("../models/User");
const Member = require("../models/Member");

const generate_member_id = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", 10);

async function ensureMemberForUser(userId, pending = true) {
    const user = await User.findById(userId);
    if (!user) throw new Error("User tidak ditemukan");

    const memberId = user.member_id || `MEM-${generate_member_id()}`;
    if (user.member_id !== memberId) {
        user.member_id = memberId;
        await user.save();
    }

    const member = await Member.findOneAndUpdate(
        { user_id: user._id },
        {
            $setOnInsert: { member_id: memberId },
            ...(pending ? { $set: { status: "pending", updated_at: new Date() } } : {}),
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return member;
}

async function updateMembershipFromOrder(order, status) {
    if (!order.items?.some((item) => item.item_type === "membership")) return null;

    const member = await ensureMemberForUser(order.user_id, false);
    member.status = status;
    member.updated_at = new Date();
    await member.save();
    return member;
}

module.exports = { ensureMemberForUser, updateMembershipFromOrder };
