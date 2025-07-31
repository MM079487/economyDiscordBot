const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const cardPack = require("../../schemas/cardPack");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile");
const userProfile = require("../../schemas/userProfile");

module.exports = new ApplicationCommand({
    command: {
        name: 'open-pack',
        description: '开卡包',
        type: 1,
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
        try {
            const selectedUserProfile = await fetchUserProfile(interaction.user.id, client)
            const listOfCardPacks = selectedUserProfile.packInventory

            if(listOfCardPacks.length == 0) return interaction.reply({
                content:"你没有任何卡包",
                ephemeral: true
            })

            const desc = listOfCardPacks.map((data, i) => {
                return `${i + 1}. (第 ${data.season} 赛季) ***${data.packTitle}*** \`x${data.quantity}\``
            }).join("/n")

            const embed = new EmbedBuilder()
            .setTitle("你的卡包")
            .setColor("Aqua")
            .setDescription(desc)
            .setThumbnail(interaction.user.displayAvatarURL())

            await interaction.reply({
                embeds: [embed],
                components: [
                    {
                        type: 1,
                        components: [
                            {
                                type: 3, // String Select Menu
                                custom_id: 'pack-inventory-menu',
                                placeholder: "选择要打开的卡包",
                                options: listOfCardPacks.map((data, i) => { return { label: data.packTitle, value: data.season } })
                            }]
                    }
                ],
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