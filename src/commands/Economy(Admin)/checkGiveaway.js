const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const getGiveawayRound = require("../../functions/gambling/getGiveawayRound");

module.exports = new ApplicationCommand({
    command: {
        name: 'check-giveaway',
        description: '查看抽奖用户',
        type: 1,
        default_member_permissions: PermissionFlagsBits.Administrator.toString(),
        options: [{
            name: 'giveaway-id',
            description: '抽奖id',
            type: ApplicationCommandOptionType.Integer,
            required: true
        }]
    },
    options: {
        botOwner: false
    },
    /**
     * 
     * @param {DiscordBot} client 
     * @param {ChatInputCommandInteraction} interaction 
     */
    run: async (client, interaction) => {
        const giveawayRoundIdInput = interaction.options.getInteger("giveaway-id")

        try {

            const currentGiveaway = await getGiveawayRound(giveawayRoundIdInput)

            if (!currentGiveaway) return interaction.reply({
                content: "请检查id是否正确",
                ephemeral: true
            })

            //if empty
            if(currentGiveaway.usersId.length < 1) return interaction.reply({
                content: "无人加入抽奖",
                ephemeral: true
            })
            

            const text = currentGiveaway.usersId.map((userId, index) => `<@${userId}>`).join(", ")

            const embed = new EmbedBuilder()
                .setTitle(`Giveaway #${giveawayRoundIdInput} Users`)
                .setColor("Green")
                .setDescription(text)
            
            interaction.reply({
                embeds: [embed],
                ephemeral: true
            })

        } catch (err) {
            await interaction.reply({
                content: 'Something went wrong.',
                files: [
                    new AttachmentBuilder(Buffer.from(`${err}`, 'utf-8'), { name: 'output.ts' })
                ]
            });

            console.log(err)
        };
    }
}).toJSON();