const { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder, EmbedBuilder } = require("discord.js");
const DiscordBot = require("../../client/DiscordBot");
const ApplicationCommand = require("../../structure/ApplicationCommand");
const fetchUserProfile = require("../../functions/economy/fetchUserProfile");
const userProfile = require("../../schemas/userProfile");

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

            if(betAmountInput > currentUserProfile.balance) return interaction.reply({
                content:"你身上没有这么多钱",
                ephemeral: true
            })

            if(betAmountInput < 10) return interaction.reply({
                content:"最少$10一次",
                ephemeral: true
            })

            const betAmountDouble = betAmountInput*2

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

            const targetIndex = Math.floor(Math.random() * listOfCards.length);


            const embed = new EmbedBuilder()
                .setTitle(`${interaction.user.tag} 的射龙门`)
                .setThumbnail(interaction.user.displayAvatarURL())
                .setFields({ name: `|${listOfCards[randomIndex1]}| - |?|`, value: `你得到：?` })
                .setFooter({ text: `赌注：$${betAmountInput}` })

            interaction.reply({
                embeds: [embed]
            })

            setTimeout(() => {
                embed
                    .setFields({ name: `|${listOfCards[randomIndex1]}| - |${listOfCards[randomIndex2]}|`, value: `你得到：?` })

                interaction.editReply({
                    embeds: [embed]
                })

            }, 1500);

            setTimeout(async () => {
                //before all action, deduct bet amount from user
                let userBalanceAfterBet = currentUserProfile.balance - betAmountInput


                //if user win the bet
                if (targetIndex > randomIndex1 && targetIndex < randomIndex2) {
                    embed
                        .setDescription("# Goal ⚽")
                        .setColor("Gold")
                        .setFooter({ text: `赌注：$${betAmountInput} (成功 +$${betAmountDouble})` })

                    await userProfile.findOneAndUpdate({ _id: currentUserProfile._id }, { balance: userBalanceAfterBet + betAmountDouble })

                    //else if user unfortunately get the exact number
                } else if (targetIndex == randomIndex1 || targetIndex == randomIndex2) {
                    embed
                        .setDescription("# 撞tiang 💈")
                        .setColor("LuminousVividPink")
                        .setFooter({ text: `赌注：$${betAmountInput} (撞tiang -$${betAmountDouble})` })

                    await userProfile.findOneAndUpdate({ _id: currentUserProfile._id }, { balance: userBalanceAfterBet - betAmountInput })

                    //else user lose the bet
                } else {
                    embed
                        .setDescription("# Out ⛔")
                        .setColor("DarkVividPink")
                        .setFooter({ text: `赌注：$${betAmountInput} (失败 -$${betAmountInput})` })

                    await userProfile.findOneAndUpdate({ _id: currentUserProfile._id }, { balance: userBalanceAfterBet })
                }

                embed
                    .setFields({ name: `|${listOfCards[randomIndex1]}| - |${listOfCards[randomIndex2]}|`, value: `你得到：${listOfCards[targetIndex]}` })

                interaction.editReply({
                    embeds: [embed]
                })
            }, 3500);


 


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