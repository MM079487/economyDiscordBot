const giveaway = require("../../schemas/giveaway.js")

async function setGiveawayRoundUser(giveawayRoundId, userId) {
    const roundFound = await giveaway.findOne({ giveawayId: giveawayRoundId })
    const userFound = await giveaway.findOne({ giveawayId: giveawayRoundId, "usersId": userId })

    if(roundFound){
        await giveaway.findOneAndUpdate(
            { giveawayId: giveawayRoundId },
            {
                $push: {
                    usersId: userId
                }
            }
        )
    }else return false
}

module.exports = setGiveawayRoundUser