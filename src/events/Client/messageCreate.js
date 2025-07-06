const { success, info, error } = require("../../utils/Console");
const Event = require("../../structure/Event");
const userProfile = require("../../schemas/userProfile");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile");
const { EmbedBuilder } = require("discord.js");

module.exports = new Event({
    event: 'messageCreate',
    once: false,
    run: async (__client__, message) => {
        if (message.author.bot) return false

        const moneyPerMessage = 10
        const profileFound = await fetchUserProfile(message.author.id)

        // add money to user when 1 message is sent
        await userProfile.findOneAndUpdate(
            { _id: profileFound._id }, 
            { balance: await profileFound.balance + moneyPerMessage }
        )

        //give daily reward
        const userLastDailyDate = profileFound.lastDailyDate.setHours(0, 0, 0, 0)
        const currentDate = new Date().setHours(0, 0, 0, 0)
        const dailyRewardMoney = 3000


        //user last daily is in the past
        console.log(userLastDailyDate, currentDate)


        if(userLastDailyDate < currentDate){
            //give daily reward & update date
            await userProfile.findOneAndUpdate(
                { _id: profileFound._id },
                { 
                    balance: await profileFound.balance + dailyRewardMoney ,
                    lastDailyDate: new Date()
                }
            )
            const embed = new EmbedBuilder()
            .setTitle("每日签到")
            .setColor("")
            .setDescription("奖励已发放 ( + $3000 )")
            .setFooter({ text: "每天凌晨12点刷新" })

            message.reply({
                embeds: [embed]
            })

        }//else dont send any
    }
}).toJSON();