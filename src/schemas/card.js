const { Schema, model } = require('mongoose');

const cardSchema = new Schema({
    cardName: String,
    rarity: String,
    season: Number,
    imageUrl: String
});

module.exports = model("card", cardSchema, "cards")