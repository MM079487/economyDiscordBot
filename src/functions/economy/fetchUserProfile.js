const { Types } = require("mongoose");
const userProfile = require("../../schemas/userProfile");
const { error, info } = require("../../utils/Console");

async function fetchUserProfile(userId, client) {
    let profileFound = await userProfile.findOne({ userId: userId });

    if (!profileFound) {

        let discordUser;
        try {
            discordUser = await client.users.fetch(userId);
        } catch (err) {
            error(`Failed to fetch Discord user ${userId}: ${err.message}`);
            return null;
        }

        profileFound = await new userProfile({
            _id: new Types.ObjectId(),
            userId: userId,
            lastDailyDate: new Date(),
            username: discordUser.username,
            avatarUrl: discordUser.displayAvatarURL({ dynamic: true }),
        });

        await profileFound.save().then(async profile => {
            info(`New profile Created: ${profile.userId}`);
        }).catch(e => {
            error(e);
        })
        return profileFound;
    } else return profileFound;
}

module.exports = fetchUserProfile