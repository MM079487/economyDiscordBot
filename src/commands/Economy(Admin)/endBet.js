const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const getBetRound = require("../../functions/gambling/getBetRound");
const bet = require("../../schemas/bet");
const { info } = require("../../utils/Console");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile");
const userProfile = require("../../schemas/userProfile");

module.exports = new ApplicationCommand({
    command: {
        name: 'end-bet',
        description: '结束一场赌局',
        type: 1,
        default_member_permissions: PermissionFlagsBits.Administrator.toString(),
        options: [{
            name: 'id',
            description: '赌局id',
            type: ApplicationCommandOptionType.String,
            required: true
        },
        {
            name: 'result',
            description: '胜利选项 (1 / 2)',
            type: ApplicationCommandOptionType.Integer,
            min_value: 1,
            max_value: 2,
            required: true
        }
        ]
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
        const betIdText = interaction.options.getString("id")
        const resultOptionInt = interaction.options.getInteger("result")

        try {
            const currentBet = await getBetRound(betIdText)
            let resultOptionStr;
            let resultScores = {
                "option1": currentBet.option1Int,
                "option2": currentBet.option2Int
            }

            if (resultOptionInt == 1) { //option 1 win
                resultOptionStr = currentBet.option1Str
            } else { //option 2 win
                resultOptionStr = currentBet.option2Str
            }

            if (!currentBet) return interaction.reply({
                content: "找不到赌局",
                ephemeral: true
            })


            //give reward to users
            let selectedRound = await getBetRound(betIdText)
            let usersListArray = selectedRound.usersId
            let winUsersList = []
            let loseUsersList = []
            let loserTotalBetAmount = 0
            for (let i = 0; i < usersListArray.length; i++) {
                if (usersListArray[i].choosenOption == resultOptionInt) {
                    //filter who won and give money
                    winUsersList.push({
                        "id": usersListArray[i].userId,
                        "betAmount": usersListArray[i].betAmount
                    })
                } else {
                    //filter who lost and deduct money
                    loseUsersList.push({
                        "id": usersListArray[i].userId,
                        "betAmount": usersListArray[i].betAmount
                    })
                    loserTotalBetAmount += usersListArray[i].betAmount
                }
            }

            //赢家平分获得输家总投注

            //if no user lose
            if (loseUsersList.length == 0) {
                //give all user 2x money
                winUsersList.forEach(async (winUser) => {
                    const selectedUserProfile = await fetchUserProfile(winUser.id, client)
                    await userProfile.findOneAndUpdate({ _id: selectedUserProfile._id }, { balance: selectedUserProfile.balance + (winUser.betAmount * 2) })
                })

                //send announcement
                let winUsersText = winUsersList.map(user => `<@${user.id}>($${user.betAmount}) `).join(", ")

                let noUserLoseEmbed = new EmbedBuilder()
                    .setTitle(currentBet.betTitle + " (结束)")
                    .setDescription(`# ${currentBet.option1Str} (${resultScores.option1}人) VS ${currentBet.option2Str} (${resultScores.option2}人)\n赌局结束， \`${resultOptionStr}\` 胜出\n所有人获得x2投注（无输家）`)
                    .setFields(
                        { name: "赢家: ", value: winUsersText },
                        { name: "输家: ", value: "无" },
                    )
                    .setColor("Red")
                    .setTimestamp()
                    .setFooter({ text: String(currentBet.betId) })

                interaction.reply({
                    embeds: [noUserLoseEmbed]
                })
            } else {
                let descText = ""
                const devidedLoserBetAmount = Number(loserTotalBetAmount / winUsersList.length)
                const roundedDevidedLoserBetAmount = Math.round(devidedLoserBetAmount)
                //if both team have users
                
                //if no winners
                if (winUsersList.length == 0) {
                    descText = `# ${currentBet.option1Str} (${resultScores.option1}人) VS ${currentBet.option2Str} (${resultScores.option2}人)\n赌局结束， \`${resultOptionStr}\` 胜出\n赢家平分获得输家总投注 （但无赢家）\n`
                }else{
                    //if there are winners
                    descText = `# ${currentBet.option1Str} (${resultScores.option1}人) VS ${currentBet.option2Str} (${resultScores.option2}人)\n赌局结束， \`${resultOptionStr}\` 胜出\n赢家平分获得输家总投注x2 \n**$${loserTotalBetAmount} ÷ ${winUsersList.length}人 ≈ $${devidedLoserBetAmount.toLocaleString("en-US")} = ___($${(roundedDevidedLoserBetAmount*2).toLocaleString("en-US")}/人)___**`
                }
                
                //send announcement
                let winUsersText = winUsersList.map(user => `<@${user.id}>($${user.betAmount}) `).join(", ")
                let loseUsersText = loseUsersList.map(user => `<@${user.id}>($${user.betAmount}) `).join(", ")

                let betEndEmbed = new EmbedBuilder()
                    .setTitle(currentBet.betTitle + " (结束)")
                    .setDescription(descText)
                    .setFields(
                        { name: "赢家: ", value: winUsersText },
                        { name: "输家: ", value: loseUsersText },
                    )
                    .setColor("Red")
                    .setTimestamp()
                    .setFooter({ text: String(currentBet.betId) })

                interaction.reply({
                    embeds: [betEndEmbed]
                })

                //if there are winners
                if(winUsersList.length !== 0){ 
                    //add money to winner collected by losers (equally devided)
                    //add winner's bet money to winner
                    winUsersList.forEach(async (winUser) => {
                        const selectedUserProfile = await fetchUserProfile(winUser.id, client)
                        let userBetAmountEntry = selectedRound.usersId.find(user => user.userId == winUser.id)
                        await userProfile.findOneAndUpdate({ _id: selectedUserProfile._id }, { balance: selectedUserProfile.balance + userBetAmountEntry.betAmount + (roundedDevidedLoserBetAmount*2) })
                    })
                }//else dont send out money
            }

            //remove from db
            await bet.findOneAndDelete({ betId: betIdText }).then(round => {
                info(`Bet round removed: ${round.betId}`)
            })



        } catch (err) {
            console.log(err)
            await interaction.reply({
                content: 'Something went wrong.',
                files: [
                    new AttachmentBuilder(Buffer.from(`${err}`, 'utf-8'), { name: 'output.ts' })
                ]
            });
        };
    }
}).toJSON();