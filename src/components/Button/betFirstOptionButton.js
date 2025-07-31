const { ButtonInteraction, StringSelectMenuBuilder, ActionRowBuilder, StringSelectMenuOptionBuilder, ComponentType } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const Component = require("../../structure/Component");
const getBetRound = require("../../functions/gambling/getBetRound");
const bet = require("../../schemas/bet");
const setBetRoundUser = require("../../functions/gambling/setBetRoundUser");
const getUserProfile = require("../../functions/economy/getUserProfile.js");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile.js");
const userProfile = require("../../schemas/userProfile.js");

module.exports = new Component({
    customId: 'bet-first-option-button',
    type: 'button',
    /**
     * 
     * @param {DiscordBot} client 
     * @param {ButtonInteraction} interaction 
     */
    run: async (client, interaction) => {
    let betRoundId = interaction.message.embeds[0].footer.text
        let currentBetRound = await getBetRound(betRoundId)
        let userId = interaction.user.id
        let userSelected = await getUserProfile(userId)



        if (currentBetRound) { //if round is found
            const found = await bet.findOne({ betId: betRoundId, "usersId.userId": userId })
            const roundFound = await bet.findOne({ betId: betRoundId })
            if (found) return interaction.reply({
                content: "你已经选过了",
                ephemeral: true
            })
            
            if(roundFound.locked) return interaction.reply({
                content: "赌局已上锁，无法投注",
                ephemeral: true
            })

            //prevent user not found
            if (!userSelected) return interaction.reply({
                content: "你身上没有钱，无法投注",
                ephemeral: true
            })

            let isRoundFound = await bet.findOne({ betId: betRoundId });
            if (isRoundFound) {

                const amountOptions = [10, 50, 100, 500, 800, 1000, 5000, 8000, 10000, 50000, 80000, 100000, 500000, 800000, 1000000, 5000000, 8000000, 10000000, 50000000, 80000000, 100000000, 500000000, 800000000, 1000000000, 5000000000, 8000000000]
                const affordableOption = amountOptions.filter(amount => amount <= userSelected.balance)

                if (affordableOption.length == 0) { //no amount above is affordable
                    return interaction.reply({
                        content: `选取失败, 余额不足...`, //option 1 not selected
                        ephemeral: true
                    });
                }

                //add user to bet round usersId array
                await bet.updateOne({ betId: Number(betRoundId) }, { option1Int: currentBetRound.option1Int + 1 }) //+1 vote to bet
                let updatedBet = await bet.findOne({ betId: Number(betRoundId) })
                await setBetRoundUser(betRoundId, userId, 1, 10) //selected option 2 and choose $10 (default)

                const selectMenu = new StringSelectMenuBuilder()
                    .setCustomId('bet_amount')
                    .setPlaceholder('选择投注多少')
                    .addOptions(
                        affordableOption.map(amount =>
                            new StringSelectMenuOptionBuilder()
                                .setLabel(`$${amount.toLocaleString("en-US")}`)
                                .setValue(amount.toString())
                        )
                    );

                const row = new ActionRowBuilder().addComponents(selectMenu);

                interaction.reply({
                    content: `选取成功，请选择投注`, //option 1 selected,
                    components: [row],
                    ephemeral: true
                });

                const collector = interaction.channel.createMessageComponentCollector({
                    componentType: ComponentType.StringSelect,
                    time: 15000, // 15 seconds
                    filter: i => i.user.id === interaction.user.id
                });

                collector.on('collect', async i => {
                    //update user bet amount
                    const selected = i.values[0];
                    await setBetRoundUser(betRoundId, userId, 1, selected)

                    //deduct money
                    const selectedUserProfile = await fetchUserProfile(userId, client)
                    await userProfile.findOneAndUpdate({ _id: selectedUserProfile._id }, { balance: selectedUserProfile.balance - selected })

                    //edit reply
                    await i.update({
                        content: `${updatedBet.option1Str} 选择成功，赌注为 $${selected}.`,
                        components: []
                    });

                    collector.stop();
                });

                collector.on('end', collected => {
                    if (collected.size === 0) {
                        interaction.editReply({
                            content: `⏰ 反应时间过长，成功选择${updatedBet.option1Str}, 自动选择投注 $10`,
                            components: []
                        });
                    }
                });

            } else return interaction.reply({
                content: `选取失败, 未知错误`,
                ephemeral: true
            });

        } else {
            await interaction.reply({
                content: "未知错误 (赌局可能已结束)",
                ephemeral: true
            });
        }
    }
}).toJSON();