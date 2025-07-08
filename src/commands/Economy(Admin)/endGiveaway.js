const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const getGiveawayRound = require("../../functions/gambling/getGiveawayRound");
const getUserProfile = require("../../functions/economy/getUserProfile")
const { info } = require("../../utils/Console");
const giveaway = require("../../schemas/giveaway");
const userProfile = require("../../schemas/userProfile");

module.exports = new ApplicationCommand({
    command: {
        name: 'end-giveaway',
        description: '结束抽奖',
        type: 1,
        default_member_permissions: PermissionFlagsBits.Administrator.toString(),
        options: [{
            name: 'id',
            description: '抽奖id',
            type: ApplicationCommandOptionType.Integer,
            required: true
        }]
    },
    options: {
        botOwner: true
    },
    /**
     * 
     * @param {DiscordBot} client 
     * @param {ChatInputCommandInteraction} interaction 
     */
    run: async (client, interaction) => {
        const giveawayIdInput = interaction.options.getInteger("id")

        try {
            const currentGiveaway = await getGiveawayRound(giveawayIdInput)

            if(!currentGiveaway) return interaction.reply({
                content:"找不到抽奖",
                ephemeral: true
            })

            //give reward to winner + $100 from buying ticket
            const winAmount = currentGiveaway.winAmount
            const usersId = currentGiveaway.usersId

            const randomUserIndex = Math.floor(Math.random() * usersId.length)
            const targetWinner = await getUserProfile(usersId[randomUserIndex])
            
            await userProfile.findOneAndUpdate({ _id: targetWinner._id }, { balance: targetWinner.balance + winAmount + 100 })
            

            const embed = new EmbedBuilder()
            .setTitle(`幸运抽奖 #${giveawayIdInput} 结束`)
            .setColor("Red")
            .setDescription(`# 赢家: <@${usersId[randomUserIndex]}>\n赢得 $${winAmount.toLocaleString("en-US")}`)

            interaction.reply({
                embeds: [embed]
            })


            //remove from db
            await giveaway.findOneAndDelete({ giveawayId: giveawayIdInput }).then(round => {
                info(`Giveaway round removed: ${round.giveawayId}`)
            })



        } catch (err) {
            console.log(err)
            await interaction.reply({
                content: 'Something went wrong.',
                files: [
                    new AttachmentBuilder(Buffer.from(`${err}`, 'utf-8'), { name: 'output.ts' })
                ]
            });
        };
    }
}).toJSON();