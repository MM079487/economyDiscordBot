const { Schema, model } = require('mongoose');
const mongoose = require("mongoose")
const mongooseSequence = require("mongoose-sequence")

const betSchema = new Schema({
    betTitle: String,
    locked: Boolean,
    option1Str: String,
    option2Str: String,
    option1Int: Number,
    option2Int: Number,
    usersId: [Object],
});

betSchema.plugin(mongooseSequence(mongoose), { inc_field: "betId" })

module.exports = model("bet", betSchema, "bets")