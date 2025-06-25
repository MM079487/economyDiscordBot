const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot.js");
const ApplicationCommand = require("../../structure/ApplicationCommand.js");
const getBetRound = require("../../functions/gambling/getBetRound.js");

module.exports = new ApplicationCommand({
    command: {
        name: 'check-bet',
        description: '查看赌局投注人数',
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
        botOwner: false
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

            if(currentBet.usersId.length < 1) return interaction.reply({
                content:"无人下注",
                ephemeral: true
            })

            let option1Users = []
            let option2Users = []

            currentBet.usersId.forEach((element) => {
                if(element.choosenOption == 1){
                    //if user chose 1st option
                    option1Users.push({
                        "id":element.userId,
                        "betAmount":element.betAmount
                    })
                }else{
                    //if user chose 2nd option
                    option2Users.push({
                        "id":element.userId,
                        "betAmount":element.betAmount
                    })
                }
            })
            
            let option1UsersText = option1Users.map(user => `<@${user.id}>($${user.betAmount}) `).join(", ")
            let option2UsersText = option2Users.map(user => `<@${user.id}>($${user.betAmount}) `).join(", ")

            let embed = new EmbedBuilder()
                .setTitle(`BET ${betIdText} USERS`)
                .setDescription(`OPTION 1: *${option1UsersText}*\nOPTION 2: *${option2UsersText}*`)
                .setColor("Green")

            interaction.reply({
                embeds:[embed],
                ephemeral: true
            })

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