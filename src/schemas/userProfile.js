const { Schema, model } = require('mongoose');

const userProfileSchema = new Schema({
    _id: Schema.Types.ObjectId,
    userId: String,
    balance: { type: Number, default: 0 },
    lastDailyDate: { type: Date, default: new Date()}
});

module.exports = model("userProfile", userProfileSchema, "userProfiles")