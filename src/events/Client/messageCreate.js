const { success, info, error } = require("../../utils/Console");
const Event = require("../../structure/Event");
const userProfile = require("../../schemas/userProfile");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile");
const { EmbedBuilder, ChannelType } = require("discord.js");

module.exports = new Event({
    event: 'messageCreate',
    once: false,
    run: async (__client__, message) => {
        if (message.author.bot) return false
        if(message.channel.type == ChannelType.DM){
            const guildId = "974494856099549204"
            const channelId = "1436594189386256425"

            //test channels:
            // const guildId = "797265684618543141"
            // const channelId = "1391630864697397368"

            let embed = new EmbedBuilder()
            .setTitle("匿名投稿")
            .setColor("Random")
            .setDescription(`${message.content}\n匿名`)
            
            if(message.attachments.size > 0){
                __client__.guilds.cache.get(guildId).channels.cache.get(channelId).send({
                    files: Array.from(message.attachments.values()),
                    embeds:[embed]
                })
            }else{
                __client__.guilds.cache.get(guildId).channels.cache.get(channelId).send({
                    embeds:[embed]
                })
            }
            
            message.reply("已发送")
        }

        const moneyPerMessage = 10
        const profileFound = await fetchUserProfile(message.author.id, __client__)

        // add money to user when 1 message is sent
        await userProfile.findOneAndUpdate(
            { _id: profileFound._id }, 
            { balance: await profileFound.balance + moneyPerMessage }
        )

        //give daily reward
        const userLastDailyDate = await new Date(profileFound.lastDailyDate)
        const currentDate = new Date()
        const dailyRewardMoney = 3000



        //if user last daily is in the past
        if(userLastDailyDate.toLocaleDateString() !== currentDate.toLocaleDateString()){
            //give daily reward & update date
            await userProfile.findOneAndUpdate(
                { _id: profileFound._id },
                { 
                    balance: await profileFound.balance + dailyRewardMoney ,
                    lastDailyDate: new Date(),
                    dailyPackUsage: 0
                    
                }
            )
            const embed = new EmbedBuilder()
            .setTitle("每日签到")
            .setColor("Green")
            .setDescription(`${message.author.username} 奖励已发放 ( + $3000 )`)
            .setThumbnail(message.author.displayAvatarURL())
            .setFooter({ text: "每天凌晨12点刷新" })

            __client__.guilds.cache.get("974494856099549204").channels.cache.get("1392129709000757329").send({
                embeds: [embed],
                ephemeral: true
            })

        }//else dont send any
    }
}).toJSON();