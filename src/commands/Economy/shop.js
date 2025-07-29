const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const cardPack = require("../../schemas/cardPack");
const userProfile = require("../../schemas/userProfile");

module.exports = new ApplicationCommand({
    command: {
        name: 'shop',
        description: '购买卡包',
        type: 1
    },
    options: {
        botOwner: false,
        cooldown: 5000
    },
    /**
     * 
     * @param {DiscordBot} client 
     * @param {ChatInputCommandInteraction} interaction 
     */
    run: async (client, interaction) => {

        try {

            const cardPacksList = await cardPack.find({})
            const descArray = await Promise.all(
                cardPacksList.map(async (data, i) => {
                    const seasonNum = await data.season
                    const user = await userProfile.findOne({ userId: interaction.user.id });
                    const targetPack = user?.packInventory?.find(pack => pack.season === seasonNum);

                    let penaltyPrice;
                    if (await targetPack && await targetPack.quantity) {
                        if (await user.dailyPackUsage >= 1) {
                            penaltyPrice = Number(await data.packPrice) ** Number(await user.dailyPackUsage);
                        }else{
                            penaltyPrice = Number(await data.packPrice);
                        }
                    }else{
                        penaltyPrice = Number(await data.packPrice);
                    }

                    await console.log(penaltyPrice, await targetPack)

                    return await `${i + 1}. (第 ${data.season} 赛季) ***${data.packTitle}*** __内含 ${data.cardsPerPack} 张__ \`$${penaltyPrice.toLocaleString("en-US")}\``;
                })
            )

            const desc = descArray.join("\n")


            const embed = new EmbedBuilder()
                .setTitle("卡牌商店")
                .setColor("Green")
                .setDescription(desc)
                .setFooter({ text: "卡包价格惩罚在每次领取每日奖励后重置 (惩罚价格 = 价格 ^ 当天购买卡包数量)" })

            interaction.reply({
                embeds: [embed],
                components: [
                    {
                        type: 1,
                        components: [
                            {
                                type: 3, // String Select Menu
                                custom_id: 'shop-menu',
                                placeholder: "选择要购买的卡包",
                                options: cardPacksList.map((data, i) => { return { label: data.packTitle, value: data.season } })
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