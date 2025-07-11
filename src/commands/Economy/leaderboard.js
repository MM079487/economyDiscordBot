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
            },
            {
                name: 'full-number',
                description: '要负显示完整数目？',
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
        const descendingInput = interaction.options.getBoolean("descending")
        const fullNumberInput = interaction.options.getBoolean("full-number")

        function convert(n) {
            const matrix = {
                "OC": 1.0e+27,
                "SP": 1.0e+24,
                "SX": 1.0e+21,
                "QN": 1.0e+18,
                "QD": 1.0e+15,
                "T": 1.0e+12,
                "B": 1.0e+9,
                "M": 1.0e+6,
                "K": 1.0e+3,
                "": 1.0e+0
            };
            // Loop through matrix and return formatted value
            for (const k in matrix)
                if (Math.abs(Number(n)) >= matrix[k])
                    return (Number(n) / matrix[k]).toFixed(2) + k;
        };

        try {
            let users, text;

            users = await userProfile.find().sort({ balance: -1 }).limit(10)
            text = users.map((user, index) => `${index + 1}. <@${user.userId}> - $${convert(user.balance)}`).join("\n")

            if (descendingInput) {
                users = await userProfile.find().sort({ balance: 1 }).limit(10)
            }

            if(fullNumberInput){   
                text = users.map((user, index) => `${index + 1}. <@${user.userId}> - $${user.balance.toLocaleString("en-US")}`).join("\n")
            }


            const embed = new EmbedBuilder()
                .setTitle("赌鬼排行榜")
                .setColor("White")
                .setDescription(text)

            interaction.reply({
                embeds: [embed]
            })

        } catch (err) {
            await interaction.reply({
                content: 'Something went wrong.',
                files: [
                    new AttachmentBuilder(Buffer.from(`${err}`, 'utf-8'), { name: 'output.ts' })
                ]
            });
        };
    }
}).toJSON();