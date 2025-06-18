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
        cooldown: 5000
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

            
            //generate random number from 0 to 100
            let randomNumber1, randomNumber2;

            do {
                randomNumber1 = Math.floor(Math.random() * 101)
                randomNumber2 = Math.floor(Math.random() * 101)

                //switch position if num1 > num2
                if (randomNumber1 > randomNumber2) [randomNumber1, randomNumber2] = [randomNumber2, randomNumber1]

                //while two number is not suitable then regenerate
            } while (randomNumber1 == randomNumber2 || randomNumber2 - randomNumber1 > 20);

            //random number from 0 to 100
            const targetNumber = Math.floor(Math.random() * 101)

            const embed = new EmbedBuilder()
                .setTitle(`${interaction.user.tag} 的射龙门`)
                .setThumbnail(interaction.user.displayAvatarURL())
                .setFields({ name: `|${randomNumber1}| - |?|`, value: `你得到：?` })
                .setFooter({ text: `赌注：$${betAmountInput}` })

            interaction.reply({
                embeds: [embed]
            })

            setTimeout(() => {
                embed
                    .setFields({ name: `|${randomNumber1}| - |${randomNumber2}|`, value: `你得到：?` })

                interaction.editReply({
                    embeds: [embed]
                })

            }, 1500);

            setTimeout(async () => {
                //before all action, deduct bet amount from user
                let userBalanceAfterBet = currentUserProfile.balance - betAmountInput


                //if user win the bet
                if (targetNumber > randomNumber1 && targetNumber < randomNumber2) {
                    embed
                        .setDescription("# Goal ⚽")
                        .setColor("Gold")
                        .setFooter({ text: `赌注：$${betAmountInput} (成功 +$${betAmountDouble})` })

                    await userProfile.findOneAndUpdate({ _id: currentUserProfile._id }, { balance: userBalanceAfterBet + betAmountDouble })

                    //else if user unfortunately get the exact number
                } else if (targetNumber == randomNumber1 || targetNumber == randomNumber2) {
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
                    .setFields({ name: `|${randomNumber1}| - |${randomNumber2}|`, value: `你得到：${targetNumber}` })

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