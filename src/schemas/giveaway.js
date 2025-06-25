const { Schema, model } = require('mongoose');
const mongoose = require("mongoose")
const mongooseSequence = require("mongoose-sequence")

const giveawaySchema = new Schema({
    winAmount: Number,
    usersId: [Object],
});

giveawaySchema.plugin(mongooseSequence(mongoose), { inc_field: "giveawayId" })

module.exports = model("giveaway", giveawaySchema, "giveaways")