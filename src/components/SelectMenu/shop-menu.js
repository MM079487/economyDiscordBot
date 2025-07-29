const DiscordBot = require("../../client/DiscordBot");
const Component = require("../../structure/Component");
const cardPack = require("../../schemas/cardPack");
const { EmbedBuilder } = require("discord.js");

module.exports = new Component({
    customId: 'shop-menu',
    type: 'select',
    /**
     * 
     * @param {DiscordBot} client 
     * @param {import("discord.js").AnySelectMenuInteraction} interaction 
    */
    run: async (client, interaction) => {
        const userId = interaction.user.id
        const fetchUserProfile = require("../../functions/economy/fetchUserProfile");
        const userProfile = require("../../schemas/userProfile");
        const selectedUserProfile = await fetchUserProfile(userId);
        const embed = new EmbedBuilder()

        //give daily reward
        const userLastDailyDate = await new Date(selectedUserProfile.lastDailyDate)
        const currentDate = new Date()



        //if user last daily is in the past
        if (userLastDailyDate.toLocaleDateString() !== currentDate.toLocaleDateString()) {
            //clear dailyPackUsage
            await userProfile.updateOne(
                {
                    userId
                },
                {
                    $set: { dailyPackUsage: 0 }
                }
            )
        }

        const selectedOption = interaction.values[0];

        const packOfSelectedOption = await cardPack.findOne({ season: selectedOption });
        const priceOfSelectedPack = packOfSelectedOption.packPrice;

        const userBalance = selectedUserProfile.balance;

        const seasonNum = Number(selectedOption)
        const user = await userProfile.findOne({ userId: userId });
        const targetPack = user?.packInventory?.find(pack => pack.season === seasonNum); //find if user have the pack

        let penaltyPrice = 0;
        if (await targetPack && await targetPack.quantity) { //if user have pack and have at least 1
            if (await user.dailyPackUsage >= 1) { //if user already bought n amount of package
                penaltyPrice = Number(priceOfSelectedPack) ** Number(user.dailyPackUsage);
            } else {//else user is a first time buyer
                penaltyPrice = Number(priceOfSelectedPack);
            }
        }else{
            penaltyPrice = Number(priceOfSelectedPack);
        }

        if (userBalance < penaltyPrice) return interaction.update({
            content: `账户余额不足，无法购买`,
            embeds: [],
            components: [],
            ephemeral: true
        });

        const newPack = {
            packTitle: packOfSelectedOption.packTitle,
            season: packOfSelectedOption.season,
            dateOfAcquire: new Date(),
            quantity: 1
        };

        const updateResult = await userProfile.updateOne(
            {
                userId,
                "packInventory.packTitle": newPack.packTitle,
                "packInventory.season": newPack.season
            },
            {
                $inc: { "packInventory.$.quantity": 1, balance: -Number(penaltyPrice) }
            }
        );

        if (updateResult.modifiedCount === 0) { //quantity not updated (user already have the card) then +1
            await userProfile.updateOne(
                { userId },
                {
                    $push: { packInventory: newPack }
                }
            );
        } //else the quantity updated (user dont have card and set quantity to 1)

        //also add 1 too daily pack usage
        await userProfile.updateOne(
            {
                userId
            },
            {
                $inc: { dailyPackUsage: +1 }
            }
        );


        embed
            .setTitle("购买成功")
            .setColor("Green")
            .setDescription(`-$${penaltyPrice.toLocaleString()}\n+(${packOfSelectedOption.packTitle})`)
            .setThumbnail(interaction.user.displayAvatarURL())
            .setFooter({ text: "卡包价格惩罚在每次领取每日奖励后重置 (惩罚价格 = 价格 ^ 当天购买卡包数量)" })

        await interaction.update({
            embeds: [embed],
            components: [],
            ephemeral: true
        });

    }
}).toJSON();