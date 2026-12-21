const { StringSelectMenuInteraction } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const Component = require("../../structure/Component");
const bet = require("../../schemas/bet");
const userProfile = require("../../schemas/userProfile");
const { AMOUNT_OPTIONS } = require("../../functions/gambling/joinBet");
const { error } = require("../../utils/Console");

// Stateless handler for the bet amount menu. Works for every user and never
// expires, because it doesn't rely on a per-click collector. Value format: betId:option:amount
module.exports = new Component({
    customId: 'bet_amount',
    type: 'select',
    /**
     *
     * @param {DiscordBot} client
     * @param {StringSelectMenuInteraction} interaction
     */
    run: async (client, interaction) => {
        await interaction.deferUpdate();

        try {
            const [betIdStr, optionStr, amountStr] = interaction.values[0].split(":");
            const betId = Number(betIdStr);
            const option = Number(optionStr);
            const amount = Number(amountStr);
            const userId = interaction.user.id;

            if (!AMOUNT_OPTIONS.includes(amount) || ![1, 2].includes(option)) {
                return interaction.editReply({ content: "无效的金额", components: [] });
            }

            const round = await bet.findOne({ betId });
            if (!round) return interaction.editReply({ content: "未知错误 (赌局可能已结束)", components: [] });
            if (round.locked) return interaction.editReply({ content: "赌局已上锁，无法更改投注", components: [] });

            const entry = round.usersId.find(u => u.userId === userId);
            if (!entry || entry.choosenOption !== option) {
                return interaction.editReply({ content: "你没有加入这场赌局", components: [] });
            }

            // Only charge/refund the difference from what's already been taken
            const delta = amount - entry.betAmount;
            if (delta !== 0) {
                const charged = await userProfile.updateOne(
                    { userId, balance: { $gte: delta } }, // for refunds (delta < 0) this always matches
                    { $inc: { balance: -delta } }
                );
                if (charged.modifiedCount === 0) {
                    return interaction.editReply({ content: "余额不足", components: [] });
                }

                await bet.updateOne(
                    { betId },
                    { $set: { "usersId.$[elem].betAmount": amount } },
                    { arrayFilters: [{ "elem.userId": userId }] }
                );
            }

            const optionName = option === 1 ? round.option1Str : round.option2Str;
            return interaction.editReply({
                content: `${optionName} 选择成功，赌注为 $${amount.toLocaleString("en-US")}.`,
                components: []
            });
        } catch (err) {
            error(err);
            return interaction.editReply({ content: "出错了，请再试一次", components: [] }).catch(() => { });
        }
    }
}).toJSON();
