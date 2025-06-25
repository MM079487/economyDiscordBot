const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const addBetRound = require("../../functions/gambling/addBetRound");

module.exports = new ApplicationCommand({
    command: {
        name: 'start-bet',
        description: '开始一场赌局',
        type: 1,
        default_member_permissions: PermissionFlagsBits.Administrator.toString(),
        options: [{
            name: 'title',
            description: '赌局标题',
            type: ApplicationCommandOptionType.String,
            required: true
        },
        {
            name: 'first-option',
            description: '选择1',
            type: ApplicationCommandOptionType.String,
            required: true
        },
        {
            name: 'second-option',
            description: '选择2',
            type: ApplicationCommandOptionType.String,
            required: true
        }
        ]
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
        const titleText = interaction.options.getString("title")
        const firstOptionText = interaction.options.getString("first-option")
        const secondOptionText = interaction.options.getString("second-option")

        try {
            const betId = await addBetRound(titleText, firstOptionText, secondOptionText)

            const embed = new EmbedBuilder()
                .setTitle(titleText)
                .setColor("Green")
                .setDescription(`# ${firstOptionText} VS ${secondOptionText}\n点击按钮加入赌局\n- 预设投注$10`)
                .setTimestamp()
                .setFooter({ text: String(betId) })

            await interaction.reply({
                embeds: [embed],
                components: [
                    {
                        type: 1,
                        components: [{
                            type: 2, // Button
                            custom_id: 'bet-first-option-button',
                            label: firstOptionText,
                            style: 1
                        },
                        {
                            type: 2, // Button
                            custom_id: 'bet-second-option-button',
                            label: secondOptionText,
                            style: 1
                        }]
                    }
                ]
            });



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