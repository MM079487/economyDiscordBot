const bet = require("../../schemas/bet");
const { error } = require("../../utils/Console");

async function setBetRoundUser(betRoundId, userId, userOption, userBetAmount) {


    const roundFound = await bet.findOne({ betId: betRoundId });
    const userFound = await bet.findOne({ betId: betRoundId, "usersId.userId": userId });

    if (userFound) { //if user already found then only update the amount
        await bet.findOneAndUpdate(
            { betId: betRoundId },
            { $set: { "usersId.$[elem].betAmount": Number(userBetAmount) } },//amount updated
            {
                arrayFilters: [{ "elem.userId": userId }]
            }
        ).catch(err => {
            error(err)
            return false
        })

        return true
    }

    if (roundFound) { //if round is found
        await bet.findOneAndUpdate(
            { betId: betRoundId },
            {
                $push: {
                    usersId: {
                        userId: userId,
                        choosenOption: userOption,
                        betAmount: Number(userBetAmount)
                    }
                }
            }

        ).catch(err => {
            error(err)
            return false
        })

        return true


    } else return false
}

module.exports = setBetRoundUser