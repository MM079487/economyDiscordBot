const DiscordBot = require("../../client/DiscordBot");
const Component = require("../../structure/Component");
const cardPack = require("../../schemas/cardPack");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile");
const userProfile = require("../../schemas/userProfile");
const { EmbedBuilder } = require("discord.js");

module.exports = new Component({
    customId: 'pack-inventory-menu',
    type: 'select',
    /**
     * 
     * @param {DiscordBot} client 
     * @param {import("discord.js").AnySelectMenuInteraction} interaction 
     */
    run: async (client, interaction) => {
        const selectedOption = interaction.values[0];

        const packOfSelectedOption = await cardPack.findOne({ season: selectedOption });

        const userId = interaction.user.id;
        const packTitle = packOfSelectedOption.packTitle;
        const season = packOfSelectedOption.season;
        const price = packOfSelectedOption.packPrice;

        const user = await userProfile.findOne({
            userId,
            packInventory: {
                $elemMatch: {
                    packTitle,
                    season,
                    quantity: 1
                }
            }
        });

        if (user) {
            // Quantity is 1 -> remove the entire pack from array
            await userProfile.updateOne(
                { userId },
                {
                    $pull: {
                        packInventory: {
                            packTitle,
                            season
                        }
                    }
                }
            );
        } else {
            // Quantity is greater than 1 -> just decrement
            const updateResult = await userProfile.updateOne(
                {
                    userId,
                    "packInventory.packTitle": packTitle,
                    "packInventory.season": season
                },
                {
                    $inc: { "packInventory.$.quantity": -1 }
                }
            );
        }


        const embed = new EmbedBuilder()
            .setTitle(packTitle)
            .setFooter({ text: `${season.toString()}:0:${interaction.user.id}` }) //season:currentPage:userid
            .setColor("White")
            .setThumbnail(interaction.user.displayAvatarURL())
            .setImage(packOfSelectedOption.imageUrl)

        await interaction.update({
            components: []
        })
        await interaction.followUp({
            embeds: [embed],
            components: [
                {
                    type: 1,
                    components: [{
                        type: 2, // Button
                        custom_id: 'open-pack-next-button',
                        label: "开卡 / 下一张",
                        style: 3
                    }],
                }

            ]
        });

    }
}).toJSON();