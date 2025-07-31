const { Schema, model } = require('mongoose');
const { type } = require('../components/SelectMenu/shop-menu');

const userProfileSchema = new Schema({
    _id: Schema.Types.ObjectId,
    userId: String,
    balance: { type: Number, default: 0 },
    lastDailyDate: { type: Date, default: new Date()},
    dailyPackUsage: { type: Number, default: 0},
    username: { type: String },
    avatarUrl: { type: String },
    packInventory: [
        {
            "packTitle": String,
            "season": Number,
            "dateOfAcquire": Date,
            "quantity": Number
        }
    ],
    cardInventory: [
        {
            "cardName": String,
            "season": Number,
            "rarity": String,
            "dateOfAcquire": Date,
            "quantity": Number
        }
    ]
});

module.exports = model("userProfile", userProfileSchema, "userProfiles")