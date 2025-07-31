const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, PermissionsBitField, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile");
const userProfile = require("../../schemas/userProfile");

module.exports = new ApplicationCommand({
    command: {
        name: 'force-deduct',
        description: '用神之手减少余额',
        type: 1,
        default_member_permissions: PermissionFlagsBits.Administrator.toString(),
        options: [
            {
                name: 'target',
                description: '给谁扣钱',
                type: ApplicationCommandOptionType.User,
                required: true  
            },
            {
                name: "amount",
                description: "扣多少钱 (不接受小数点)",
                type: ApplicationCommandOptionType.Integer,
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
        const targetUser = interaction.options.getUser("target")
        const targetAmount = interaction.options.getInteger("amount")

        try {

            if(targetUser.bot) return interaction.reply({
                content:"你不能扣bot的钱，他们没有钱",
                ephemeral: true,
            })

            if(targetAmount<1) return interaction.reply({
                content:"少过1要我怎样扣？",
                ephemeral: true,
            })

            const selectedUserProfile = await fetchUserProfile(targetUser.id, client)

            await userProfile.findOneAndUpdate({ _id: selectedUserProfile._id }, { balance: selectedUserProfile.balance - targetAmount})

            const embed = new EmbedBuilder()
            .setTitle(`成功将 $${targetAmount} 从 ${targetUser.tag} 的账户扣除`)
            .setDescription(`# $${selectedUserProfile.balance} -> $${selectedUserProfile.balance - targetAmount}`)
            .setThumbnail(targetUser.displayAvatarURL())
            .setColor("Blurple")

            await interaction.reply({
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