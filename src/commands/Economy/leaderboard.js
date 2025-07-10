const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const { info, error } = require("../../utils/Console");
const getUserProfile = require("../../functions/economy/getUserProfile.js");
const userProfile = require("../../schemas/userProfile.js");

module.exports = new ApplicationCommand({
    command: {
        name: 'leaderboard',
        description: '查看排行榜',
        type: 1,
        options: [
            {
                name: 'descending',
                description: '要负排名？',
                type: ApplicationCommandOptionType.Boolean,
                required: false
            }
        ]
    },
    options: {
        cooldown: 1000
    },
    /**
     * 
     * @param {DiscordBot} client 
     * @param {ChatInputCommandInteraction} interaction 
     */
    run: async (client, interaction) => {
        await interaction.deferReply();
        const descendingInput = interaction.options.getBoolean("descending")

        try {
            let users;

            users = await userProfile.find().sort({ balance: -1 }).limit(10)
            
            if(descendingInput){
                users = await userProfile.find().sort({ balance: 1 }).limit(10)
            }


            const text = users.map((user, index) => `${index + 1}. <@${user.userId}> - $${user.balance.toLocaleString("en-US")}`).join("\n")

            const embed = new EmbedBuilder()
                .setTitle("赌鬼排行榜")
                .setColor("White")
                .setDescription(text)

            interaction.editReply({
                embeds: [embed]
            })

        } catch (err) {
            await interaction.editReply({
                content: 'Something went wrong.',
                files: [
                    new AttachmentBuilder(Buffer.from(`${err}`, 'utf-8'), { name: 'output.ts' })
                ]
            });
        };
    }
}).toJSON();