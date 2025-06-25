const giveaway = require("../../schemas/giveaway");

async function getGiveawayRound(giveawayRoundId) {
    const roundFound = await giveaway.findOne({ giveawayId: giveawayRoundId });

    if (!roundFound) return false
    else return roundFound
}

module.exports = getGiveawayRound