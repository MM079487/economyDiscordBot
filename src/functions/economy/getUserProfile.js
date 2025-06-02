const { get } = require("mongoose");
const userProfile = require("../../schemas/userProfile");


async function getUserProfile(userId) {
    const profileFound = await userProfile.findOne({ userId: userId });

    if (!profileFound) return false
    else return profileFound
}

module.exports = getUserProfile