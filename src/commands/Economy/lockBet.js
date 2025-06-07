const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const { info, error } = require("../../utils/Console");
const getUserProfile = require("../../functions/economy/getUserProfile.js");
const getBetRound = require("../../functions/gambling/getBetRound.js");
const bet = require("../../schemas/bet.js");

module.exports = new ApplicationCommand({
    command: {
        name: 'lock-bet',
        description: '将赌局上锁',
        type: 1,
        default_member_permissions: PermissionFlagsBits.Administrator.toString(),
        options: [{
            name: 'bet-id',
            description: '赌局id',
            type: ApplicationCommandOptionType.Integer,
            required: true
        }]
    },
    options: {
        botOwner: true
    },
    /**
     * 
     * @param {DiscordBot} client 
     * @param {ChatInputCommandInteraction} interaction 
     */
    run: async (client, interaction) => {
        const betIdText = interaction.options.getInteger("bet-id");

        try {

            const currentBet = await getBetRound(betIdText)

            if(!currentBet) return interaction.reply({
                content:"找不到赌局",
                ephemeral: true
            })

            if(currentBet.locked){
                return interaction.reply({
                    content:"赌局已经上锁",
                    ephemeral: true
                })
            }else{
                await bet.findOneAndUpdate({ betId: betIdText }, { locked: true })

                let embed = new EmbedBuilder()
                .setTitle("赌局上锁🔒")
                .setDescription(`~~# ${currentBet.betTitle}~~\n${currentBet.option1Str} VS ${currentBet.option2Str}`)
                .setColor("Red")

                interaction.reply({
                    embeds: [embed],
                    ephemeral: true
                })
            }

        } catch (err) {
            await interaction.reply({
                content: 'Something went wrong.',
                files: [
                    new AttachmentBuilder(Buffer.from(`${err}`, 'utf-8'), { name: 'output.ts' })
                ]
            });
        };
    }
}).toJSON();