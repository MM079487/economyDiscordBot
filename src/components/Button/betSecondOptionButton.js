const { ButtonInteraction } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const Component = require("../../structure/Component");
const { joinBet } = require("../../functions/gambling/joinBet");

module.exports = new Component({
    customId: 'bet-second-option-button',
    type: 'button',
    /**
     *
     * @param {DiscordBot} client
     * @param {ButtonInteraction} interaction
     */
    run: async (client, interaction) => joinBet(interaction, 2)
}).toJSON();
