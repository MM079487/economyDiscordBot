const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const { info, error } = require("../../utils/Console");
const getUserProfile = require("../../functions/economy/getUserProfile.js");

module.exports = new ApplicationCommand({
    command: {
        name: 'balance',
        description: '查看余额',
        type: 1,
        options: [{
            name: 'target',
            description: '你要查看的人',
            type: ApplicationCommandOptionType.User
        }]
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
        const targetUser = interaction.options.getUser("target") || interaction.user;

        try {
            const userProfileFound = await getUserProfile(targetUser.id)

            if(!userProfileFound){
                const errorEmbed = new EmbedBuilder()
                .setTitle(`找不到 ${targetUser.tag}`)
                .setColor("Red")
                .setDescription("TA 还没赚过1毛钱")

                interaction.editReply({embeds: [errorEmbed]})
            }else{
                const embed = new EmbedBuilder()
                .setTitle(`${targetUser.tag} 的资产`)
                .setThumbnail(targetUser.displayAvatarURL({ size: 512 }))
                .setColor("Green")
                .setDescription(`# $${userProfileFound.balance}`)

                interaction.editReply({embeds: [embed]})
            }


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