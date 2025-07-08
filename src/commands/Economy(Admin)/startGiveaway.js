const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const addBetRound = require("../../functions/gambling/addBetRound");
const addGiveawayRound = require("../../functions/gambling/addGiveawayRound");
const getBetRound = require("../../functions/gambling/getBetRound");

module.exports = new ApplicationCommand({
    command: {
        name: 'start-giveaway',
        description: '开始幸运抽奖',
        type: 1,
        default_member_permissions: PermissionFlagsBits.Administrator.toString(),
        options: [{
            name: 'win-amount',
            description: '赢家奖励金额',
            type: ApplicationCommandOptionType.Number,
            min_value: 100,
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
        const winAmountInput = interaction.options.getNumber("win-amount")

        try {
            //add new giveaway round to database
            const giveawayId = await addGiveawayRound(winAmountInput)

            const embed = new EmbedBuilder()
                .setTitle("幸运抽奖")
                .setColor("Green")
                .setDescription(`# 赢家获得：$${winAmountInput.toLocaleString("en-US")}`)
                .setTimestamp()
                .setFooter({ text: String(giveawayId) })

            interaction.reply({
                embeds: [embed],
                components: [
                    {
                        type: 1,
                        components: [{
                            type: 2, // Button
                            custom_id: 'join-giveaway-button',
                            label: "加入抽奖 (-$100)",
                            style: 1
                        }]
                    }]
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