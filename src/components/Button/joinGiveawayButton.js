const { ButtonInteraction } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const Component = require("../../structure/Component");
const getUserProfile = require("../../functions/economy/getUserProfile");
const giveaway = require("../../schemas/giveaway");
const userProfile = require("../../schemas/userProfile");
const setGiveawayRoundUser = require("../../functions/gambling/setGiveawayRoundUser");

module.exports = new Component({
    customId: 'join-giveaway-button',
    type: 'button',
    /**
     * 
     * @param {DiscordBot} client 
     * @param {ButtonInteraction} interaction 
     */
    run: async (client, interaction) => {

        const userId = interaction.user.id
        const selectedUserProfile = await getUserProfile(userId)

        const giveawayRoundId = interaction.message.embeds[0].footer.text

        const found = await giveaway.findOne({ giveawayId: giveawayRoundId, "usersId": userId })

        if(found) return interaction.reply({
                content: "你已经加入这个抽奖",
                ephemeral: true
        })

        if(!selectedUserProfile) return interaction.reply({
                content: "你身上没有钱，无法投注",
                ephemeral: true
        })

        if(selectedUserProfile.balance < 100) return interaction.reply({
                content: "余额不足，无法投注",
                ephemeral: true
        })

        const isRoundFound = await giveaway.findOne({ giveawayId: giveawayRoundId })
        if(isRoundFound){
            //minus $100 from user first
            await userProfile.findOneAndUpdate({ _id: selectedUserProfile._id }, { balance: selectedUserProfile.balance - 100})

            //add user to usersList in giveaway database
            await setGiveawayRoundUser(giveawayRoundId, userId)

            interaction.reply({
                content:"加入成功，已扣除$100",
                ephemeral: true
            })



        }else return interaction.reply({
                content: `选取失败, 未知错误`,
                ephemeral: true
        });

        


    }
}).toJSON();