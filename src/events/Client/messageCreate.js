const { success, info, error } = require("../../utils/Console");
const Event = require("../../structure/Event");
const userProfile = require("../../schemas/userProfile");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile");

module.exports = new Event({
    event: 'messageCreate',
    once: false,
    run: async (__client__, message) => {
        if (message.author.bot) return false

        const moneyPerMessage = 10
        const profileFound = await fetchUserProfile(message.author.id)

        await userProfile.findOneAndUpdate(
            { _id: profileFound._id }, 
            { balance: await profileFound.balance + moneyPerMessage }
        )
    }
}).toJSON();