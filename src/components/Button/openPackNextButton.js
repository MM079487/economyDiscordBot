const { ButtonInteraction, EmbedBuilder } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const Component = require("../../structure/Component");
const cardPack = require("../../schemas/cardPack");
const card = require("../../schemas/card");
const userProfile = require("../../schemas/userProfile");

module.exports = new Component({
    customId: 'open-pack-next-button',
    type: 'button',
    /**
     * 
     * @param {DiscordBot} client 
     * @param {ButtonInteraction} interaction 
     */
    run: async (client, interaction) => {
        const [selectedSeason, currentPage, userId] = interaction.message.embeds[0].footer.text.split(":")
        const packOfSelectedOption = await cardPack.findOne({ season: selectedSeason });
        const cardsPerPack = packOfSelectedOption.cardsPerPack
        const rarityChances = packOfSelectedOption.rarityChances

        const endEmbed = new EmbedBuilder()
            .setTitle(packOfSelectedOption.packTitle)
            .setColor("Red")
            .setThumbnail(interaction.user.displayAvatarURL())
            .setDescription("# 谢谢惠顾")
            .setFooter({ text: `${packOfSelectedOption.season}:${cardsPerPack}` })

        if (userId != interaction.user.id) return await interaction.reply({
            content: "这不是你的卡包",
            ephemeral: true
        })

        if (currentPage == cardsPerPack) return await interaction.update({ //if its the last card
            embeds: [endEmbed],
            components: []
        })

        const embed = new EmbedBuilder()
            .setTitle(packOfSelectedOption.packTitle)
            .setThumbnail(interaction.user.displayAvatarURL())
            .setFooter({ text: `${packOfSelectedOption.season}:${Number(currentPage) + 1}:${userId}` })

        await getCard()

        async function getCard() {
            switch (await getRandomRarity(rarityChances).replace(/_/g, "-")) {
                case "common":
                    await getRandomCardFromDatabase("common", "普通")
                    embed.setColor("White")
                    break;
                case "uncommon":
                    await getRandomCardFromDatabase("uncommon", "罕见"),
                        embed.setColor("Green")
                    break;
                case "rare":
                    await getRandomCardFromDatabase("rare", "稀有")
                    embed.setColor("Aqua")
                    break;
                case "super-rare":
                    await getRandomCardFromDatabase("super-rare", "精英")
                    embed.setColor("Purple")
                    break;
                case "super-super-rare":
                    await getRandomCardFromDatabase("super-super-rare", "传奇")
                    embed.setColor("Gold")
                    break;
                case "ultra-rare":
                    await getRandomCardFromDatabase("ultra-rare", "神话")
                    embed.setColor("Red")
                    break;
                case "legendary-rare":
                    await getRandomCardFromDatabase("legendary-rare", "终焉")
                    embed.setColor("LuminousVividPink")
                    break;
            }
        }


        async function getRandomCardFromDatabase(rarityString, chineseRarityString) {
            const listOfRarityCards = await card.find({ rarity: rarityString })
            const randomCard = await listOfRarityCards[Math.floor(Math.random() * listOfRarityCards.length)];

            await saveToInventory(randomCard)

            embed.setDescription(`# ${chineseRarityString}`)
            embed.setImage(randomCard.imageUrl)
        }

        function getRandomRarity(rarityChances) {
            const entries = Object.entries(rarityChances);
            const totalWeight = entries.reduce((sum, [, weight]) => sum + weight, 0);

            let roll = Math.random() * totalWeight;

            for (const [rarity, weight] of entries) {
                if (roll < weight) return rarity;
                roll -= weight;
            }

            return "common"; // fallback
        }

        async function saveToInventory(cardData) {
            const newCard = {
                cardName: cardData.cardName,
                season: cardData.season,
                rarity: cardData.rarity,
                dateOfAcquire: new Date(),
                quantity: 1
            };

            const updateResult = await userProfile.updateOne(
                { userId },
                {
                    $inc: { "cardInventory.$[card].quantity": 1 }
                },
                {
                    arrayFilters: [
                        {
                            "card.cardName": newCard.cardName,
                            "card.rarity": newCard.rarity,
                            "card.season": newCard.season
                        }
                    ]
                }
            );

            if (updateResult.modifiedCount === 0) { //quantity not updated (user already have the card) then +1
                await userProfile.updateOne(
                    { userId },
                    {
                        $push: { cardInventory: newCard }
                    }
                );
            } //else the quantity updated (user dont have card and set quantity to 1)
        }


        await interaction.update({
            embeds: [embed],
            components: [
                {
                    type: 1,
                    components: [{
                        type: 2, // Button
                        custom_id: `open-pack-next-button`, //baseId:season:currentPage
                        label: "下一张",
                        style: 3
                    }],
                }
            ]
        });

    }
}).toJSON();