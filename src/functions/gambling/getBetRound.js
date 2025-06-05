const bet = require("../../schemas/bet");

async function getBetRound(betRoundId) {
    const roundFound = await bet.findOne({ betId: betRoundId });

    if (!roundFound) return false
    else return roundFound
}

module.exports = getBetRound