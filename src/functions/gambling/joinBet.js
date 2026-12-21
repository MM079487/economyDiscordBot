const { StringSelectMenuBuilder, StringSelectMenuOptionBuilder, ActionRowBuilder } = require("discord.js");
const bet = require("../../schemas/bet");
const userProfile = require("../../schemas/userProfile");
const { error } = require("../../utils/Console");

const DEFAULT_BET = 10;
const AMOUNT_OPTIONS = [10, 50, 100, 500, 800, 1000, 5000, 8000, 10000, 50000, 80000, 100000, 500000, 800000, 1000000, 5000000, 8000000, 10000000, 50000000, 80000000, 100000000, 500000000, 800000000, 1000000000, 5000000000, 8000000000];

/**
 * Handles a click on a bet option button (option 1 or 2).
 * Acknowledges the interaction FIRST (Discord requires a reply within 3s),
 * then does the DB work. No collectors are used: the amount select menu is
 * handled statelessly by components/SelectMenu/bet-amount-menu.js.
 *
 * @param {import("discord.js").ButtonInteraction} interaction
 * @param {1 | 2} option
 */
async function joinBet(interaction, option) {
    await interaction.deferReply({ ephemeral: true });

    try {
        const footer = interaction.message.embeds[0]?.footer?.text;
        const betId = Number(footer);
        const userId = interaction.user.id;

        const round = Number.isNaN(betId) ? null : await bet.findOne({ betId });
        if (!round) return interaction.editReply({ content: "未知错误 (赌局可能已结束)" });
        if (round.locked) return interaction.editReply({ content: "赌局已上锁，无法投注" });
        if (round.usersId.some(u => u.userId === userId)) return interaction.editReply({ content: "你已经选过了" });

        const profile = await userProfile.findOne({ userId });
        if (!profile) return interaction.editReply({ content: "你身上没有钱，无法投注" });

        const affordable = AMOUNT_OPTIONS.filter(a => a <= profile.balance);
        if (affordable.length === 0) return interaction.editReply({ content: "选取失败, 余额不足..." });

        // Take the default $10 up front (atomic, can't go negative)
        const charged = await userProfile.updateOne(
            { userId, balance: { $gte: DEFAULT_BET } },
            { $inc: { balance: -DEFAULT_BET } }
        );
        if (charged.modifiedCount === 0) return interaction.editReply({ content: "选取失败, 余额不足..." });

        // Join the round (atomic: only succeeds if this user isn't in it yet)
        const countField = option === 1 ? "option1Int" : "option2Int";
        const joined = await bet.updateOne(
            { betId, locked: { $ne: true }, "usersId.userId": { $ne: userId } },
            {
                $push: { usersId: { userId, choosenOption: option, betAmount: DEFAULT_BET } },
                $inc: { [countField]: 1 }
            }
        );
        if (joined.modifiedCount === 0) {
            // lost a race (double click / locked in between) -> refund
            await userProfile.updateOne({ userId }, { $inc: { balance: DEFAULT_BET } });
            return interaction.editReply({ content: "你已经选过了，或赌局已上锁" });
        }

        const optionName = option === 1 ? round.option1Str : round.option2Str;

        // Option value carries everything the select handler needs: betId:option:amount
        const menu = new StringSelectMenuBuilder()
            .setCustomId("bet_amount")
            .setPlaceholder("选择投注多少")
            .addOptions(
                affordable.slice(0, 25).map(amount =>
                    new StringSelectMenuOptionBuilder()
                        .setLabel(`$${amount.toLocaleString("en-US")}`)
                        .setValue(`${betId}:${option}:${amount}`)
                )
            );

        return interaction.editReply({
            content: `选取成功 (${optionName})，已投注预设 $${DEFAULT_BET}。如需更改请选择投注金额`,
            components: [new ActionRowBuilder().addComponents(menu)]
        });
    } catch (err) {
        error(err);
        return interaction.editReply({ content: "出错了，请再试一次" }).catch(() => { });
    }
}

module.exports = { joinBet, AMOUNT_OPTIONS, DEFAULT_BET };
