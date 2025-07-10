const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder, MessageFlags } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile");
const userProfile = require("../../schemas/userProfile");
const { error } = require("../../utils/Console");

module.exports = new ApplicationCommand({
    command: {
        name: 'in-between',
        description: '射龙门',
        type: 1,
        options: [{
            name: 'bet-amount',
            description: '赌注',
            type: ApplicationCommandOptionType.Integer,
            required: true
        }]
    },
    options: {
        botOwner: false,
        cooldown: 3000
    },
    /**
     * 
     * @param {DiscordBot} client 
     * @param {ChatInputCommandInteraction} interaction 
     */
    run: async (client, interaction) => {
        try {
            const betAmountInput = interaction.options.getInteger("bet-amount")
            const currentUserProfile = await fetchUserProfile(interaction.user.id)

            if (betAmountInput > currentUserProfile.balance) return await interaction.reply({
                content: "你身上没有这么多钱",
                ephemeral: true
            })

            if (betAmountInput < 10) return await interaction.reply({
                content: "最少$10一次",
                ephemeral: true
            })

            const betAmountDouble = betAmountInput * 2

            const listOfCards = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]
            let randomIndex1, randomIndex2;

            //generate random index from array
            do {
                randomIndex1 = Math.floor(Math.random() * listOfCards.length);
                randomIndex2 = Math.floor(Math.random() * listOfCards.length);

                //switch position if num1 > num2
                if (randomIndex1 > randomIndex2) [randomIndex1, randomIndex2] = [randomIndex2, randomIndex1]

                //while two number is not suitable then regenerate
            } while (randomIndex1 == randomIndex2 || (randomIndex2 - randomIndex1) < 3);

            let targetIndex;

            //random winning rate per day is different
            const today = new Date()
            today.setHours(0, 0, 0, 0)

            const seed = today.getTime()

            function seededRandom(seed) {
                // Xorshift-like simple hash
                let x = Math.sin(seed) * 10000;
                return x - Math.floor(x); // fractional part, always [0, 1)
            }

            const minWinRate = 0.30
            const maxWinRate = 0.80

            const randomWinRate = minWinRate + seededRandom(seed) * (maxWinRate - minWinRate);

            const finalWinRate = Math.round(randomWinRate * 100) / 100; //round off to 2 decimal places

            //random winning chance
            if (Math.random() < finalWinRate) {
                targetIndex = randomIndex1 + 1 + Math.floor(Math.random() * (randomIndex2 - randomIndex1 - 1));
            } else {
                let outOfRange;
                let tiangRate = 6 / 50  // 6 out of 50 cards to tiang
                const finalTiangRate = Math.round(tiangRate * 100) / 100

                //generate random index until it is out of range
                do {
                    outOfRange = Math.floor(Math.random() * listOfCards.length)
                } while (outOfRange >= randomIndex1 && outOfRange <= randomIndex2);
                targetIndex = outOfRange

                if (Math.random() < finalTiangRate) {
                    targetIndex = Math.random() < 0.5 ? randomIndex1 : randomIndex2;
                }
            }



            const embed = new EmbedBuilder()
                .setTitle(`射龙门 (今日胜率: ${finalWinRate * 100}%)`)
                .setThumbnail(interaction.user.displayAvatarURL())
                .setDescription(`# |${listOfCards[randomIndex1]}| - |${listOfCards[randomIndex2]}|`)
                .setFooter({ text: `-$${betAmountInput.toLocaleString("en-US")}` })

            await interaction.reply({
                embeds: [embed]
            })

            // setTimeout(async () => {
            //     embed
            //         .setDescription(`# |${listOfCards[randomIndex1]}| - |${listOfCards[randomIndex2]}|\n# 你得到：?` )

            //     await interaction.editReply({
            //         embeds: [embed]
            //     })

            // }, 1500);

            setTimeout(async () => {
                try {
                    //before all action, deduct bet amount from user
                    let userBalanceAfterBet = currentUserProfile.balance - betAmountInput

                    const session = await userProfile.startSession()
                    session.startTransaction()

                    //if user win the bet
                    if (targetIndex > randomIndex1 && targetIndex < randomIndex2) {
                        embed
                            .setFields({ name: "Goal", value: "⚽" })
                            .setColor("Gold")
                            .addFields({ name: " ", value: `-$${betAmountInput.toLocaleString("en-US")}\n+$${betAmountDouble.toLocaleString("en-US")}\n----------\n$${betAmountInput.toLocaleString("en-US")}` })
                            .setFooter({ text: `余额: $${(userBalanceAfterBet + betAmountDouble).toLocaleString("en-US")}` })

                        await userProfile.updateOne({ _id: currentUserProfile._id }, { $inc: { balance: betAmountInput } }, { session })

                        //else if user unfortunately get the exact number
                    } else if (targetIndex == randomIndex1 || targetIndex == randomIndex2) {
                        embed
                            .setFields({ name: "撞tiang", value: "💈" })
                            .setColor("LuminousVividPink")
                            .addFields({ name: " ", value: `-$${betAmountInput.toLocaleString("en-US")}\n-$${betAmountInput.toLocaleString("en-US")}\n----------\n-$${betAmountDouble.toLocaleString("en-US")}` })
                            .setFooter({ text: `余额: $${(userBalanceAfterBet - betAmountInput).toLocaleString("en-US")}` })

                        await userProfile.updateOne({ _id: currentUserProfile._id }, { $inc: { balance: -betAmountDouble } }, { session })

                        //else user lose the bet
                    } else {
                        embed
                            .setFields({ name: "Out", value: "⛔" })
                            .setColor("DarkVividPink")
                            .addFields({ name: " ", value: `-$${betAmountInput.toLocaleString("en-US")}\n+$0\n----------\n-$${betAmountInput.toLocaleString("en-US")}` })
                            .setFooter({ text: `余额: $${(userBalanceAfterBet).toLocaleString("en-US")}` })

                        await userProfile.updateOne({ _id: currentUserProfile._id }, { $inc: { balance: -betAmountInput } }, { session })
                    }

                    await session.commitTransaction()
                    await session.endSession()

                    embed.setDescription(`# |${listOfCards[randomIndex1]}| - |${listOfCards[randomIndex2]}|\n# 你得到：${listOfCards[targetIndex]}`)

                    await interaction.editReply({
                        embeds: [embed]
                    })

                } catch (err) {
                    error(err)
                    await session.abortTransaction();
                    await session.endSession();
                }
            }, 1500);





        } catch (err) {
            console.log(err)
            await session.abortTransaction();
            await session.endSession();
        };
    }
}).toJSON();