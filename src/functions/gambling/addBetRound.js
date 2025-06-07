const bet = require("../../schemas/bet");
const { error, info } = require("../../utils/Console");

async function addBetRound(titleText, option1Text, option2Text) {

    try {
        let newBet = await new bet({
            betTitle: titleText,
            locked: false,
            option1Str: option1Text,
            option2Str: option2Text,
            option1Int: 0,
            option2Int: 0,
            usersId:[]
        })

        let savedBet = await newBet.save()
        await info(`New bet round created: ${savedBet.betId}`)
        return savedBet.betId
        
    } catch (err) {
        error(err)
        return false
    }

}

module.exports = addBetRound 