const { Types } = require("mongoose");
const userProfile = require("../../schemas/userProfile");
const { error, info } = require("../../utils/Console");

async function fetchUserProfile(userId) {
    let profileFound = await userProfile.findOne({ userId: userId });

    if (!profileFound) {
        profileFound = await new userProfile({
            _id: new Types.ObjectId(),
            userId: userId,
            lastDailyDate: new Date()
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