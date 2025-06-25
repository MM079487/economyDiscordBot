
const giveaway = require("../../schemas/giveaway.js");
const { error, info } = require("../../utils/Console.js");

async function addGiveawayRound(winAmountInput) {

    try {
        let newGiveaway = await new giveaway({
            winAmount: winAmountInput,
            usersId:[]
        })

        let savedGiveaway = await newGiveaway.save()
        await info(`New giveaway round created: ${savedGiveaway.giveawayId}`)
        return savedGiveaway.giveawayId
        
    } catch (err) {
        error(err)
        return false
    }

}

module.exports = addGiveawayRound 