const { Schema, model } = require('mongoose');

const cardPackSchema = new Schema({
    packTitle: String,
    season: Number,
    packPrice: Number,
    cardsPerPack: Number,
    rarityChances: {
        "common": Number,
        "uncommon": Number,
        "rare": Number,
        "super_rare": Number,
        "super_super_rare": Number,
        "ultra_rare": Number,
        "legendary_rare": Number,
        "promo_rare": Number,
    },
    imageUrl: String,
});

module.exports = model("cardpack", cardPackSchema, "cardpacks")