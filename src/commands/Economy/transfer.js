const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, PermissionsBitField, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile");
const userProfile = require("../../schemas/userProfile");

module.exports = new ApplicationCommand({
    command: {
        name: 'transfer',
        description: '给人转账',
        type: 1,
        options: [
            {
                name: 'target',
                description: '给谁转账',
                type: ApplicationCommandOptionType.User,
                required: true  
            },
            {
                name: "amount",
                description: "多少钱 (不接受小数点)",
                type: ApplicationCommandOptionType.Integer,
                required: true
            }
        ]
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
        const targetUser = interaction.options.getUser("target")
        const targetAmount = interaction.options.getInteger("amount")

        const session = await userProfile.startSession()
        session.startTransaction()
        
        
        try {
            const currentUserProfile = await fetchUserProfile(interaction.user.id, client)
            const selectedUserProfile = await fetchUserProfile(targetUser.id, client)
            
            if(targetUser.bot) return interaction.reply({
                content:"你不能转账给bot，他们不会赌博",
                ephemeral: true,
            })
            
            if(targetAmount<1) return interaction.reply({
                content:"少过1要我怎样转？",
                ephemeral: true,
            })
            
            if(targetAmount > currentUserProfile.balance) return interaction.reply({
                content:"你没有酱多钱...",
                ephemeral: true,
            })

            if(targetUser.id == interaction.user.id) return interaction.reply({
                content:"你不能转给你自己。",
                ephemeral: true,
            })
            

            await userProfile.updateOne({ _id: selectedUserProfile._id },
                 { $inc: { balance: targetAmount } },
                 { session }
            )

            await userProfile.updateOne({ _id: currentUserProfile._id },
                 { $inc : { balance: -targetAmount } },
                 { session }
            )

            await session.commitTransaction()
            await session.endSession()


            const embed = new EmbedBuilder()
            .setTitle(`成功将 $${targetAmount.toLocaleString("en-US")} 从 ${interaction.user.tag} 转入 ${targetUser.tag} 的账户`)
            .setDescription(`# <@${interaction.user.id}> -> <@${targetUser.id}> ($${targetAmount.toLocaleString("en-US")})`)
            .setColor("Aqua")

            await interaction.reply({
                embeds: [embed]
            })


        } catch (err) {
            await session.abortTransaction();
            await session.endSession();
            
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