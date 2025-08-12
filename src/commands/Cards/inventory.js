const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile");

module.exports = new ApplicationCommand({
    command: {
        name: 'inventory',
        description: '查看背包',
        type: 1,
        options: [{
            name: "target",
            description: "选择用户",
            type: ApplicationCommandOptionType.User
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
        try {
            const selectecUser = interaction.options.getUser("target") || interaction.user;
            const BASE_URL = "https://animal-gambling.onrender.com"
            const selectedUserProfile = await fetchUserProfile(selectecUser.id, client)
            const listOfCards = selectedUserProfile.cardInventory

            const embed = new EmbedBuilder()
                .setTitle("你的卡牌收藏")
                .setColor("Aqua")
                .setThumbnail(selectecUser.displayAvatarURL())

            if (listOfCards.length == 0) return interaction.reply({
                content: "没有任何卡牌",
                ephemeral: true
            })

            const grouped = {};
            for (const card of listOfCards) {
                const rarity = card.rarity;
                if (!grouped[rarity]) grouped[rarity] = [];
                grouped[rarity].push(card);
            }

            // Build fields from groups
            const fields = Object.entries(grouped).map(([rarity, cards]) => {
                const value = cards
                    .map(c => `- ${c.cardName} ×${c.quantity}`)
                    .join('\n');

                return {
                    name: rarity.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()), // Format: "super-rare" → "Super Rare"
                    value: value || '暂无卡牌',
                    inline: false,
                };
            });

            const rarityOrder = [
                'common',
                'uncommon',
                'rare',
                'super-rare',
                'super-super-rare',
                'ultra-rare',
                'legendary-rare',
                'promo-rare'
            ];

            const rarityTranslations = {
                "common": "普通",
                "uncommon": "罕见",
                "rare": "稀有",
                "super-rare": "精英",
                "super-super-rare": "传奇",
                "ultra-rare": "神话",
                "legendary-rare": "终焉",
                "promo-rare": "典藏"
            };

            const sortedFields = rarityOrder
                .filter(rarity => grouped[rarity])
                .map(rarity => {
                    const value = grouped[rarity]
                        .map(c => `- ${c.cardName} \`×${c.quantity}\``)
                        .join('\n');

                    return {
                        name: rarityTranslations[rarity] || rarity,
                        value,
                        inline: false,
                    };
                });

            embed.setFields(...sortedFields)
            embed.setFooter({ text: `共收集了 ${listOfCards.length} 种卡牌` })
            .setURL(`${BASE_URL}/user/${selectecUser.id}`)

            await interaction.reply({
                embeds: [embed],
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