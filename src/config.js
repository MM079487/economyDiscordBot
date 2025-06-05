const config = {
    database: {
        path: './database.yml' // The database path.
    },
    development: {
        enabled: false, // If true, the bot will register all application commands to a specific guild (not globally).
        guildId: 'Your bot development guild ID',
    },
    commands: {
        prefix: 'w!', // For message commands, prefix is required. This can be changed by a database.
        message_commands: false, // If true, the bot will allow users to use message (or prefix) commands.
        application_commands: {
            chat_input: true, // If true, the bot will allow users to use chat input (or slash) commands.
            user_context: true, // If true, the bot will allow users to use user context menu commands.
            message_context: true // If true, the bot will allow users to use message context menu commands.
        }
    },
    users: {
        ownerId: process.env.OWNER_ID, // The bot owner ID, which is you.
        developers: [process.env.OWNER_ID] // The bot developers, remember to include your account ID with the other account IDs.
    },
    messages: { // Messages configuration for application commands and message commands handler.
        NOT_BOT_OWNER: '只有机器人作者可以使用这个指令',
        NOT_BOT_DEVELOPER: '只有机器人开发者可以使用这个指令',
        NOT_GUILD_OWNER: '只有服主可以使用这个指令',
        CHANNEL_NOT_NSFW: '这条指令不能在这里执行',
        MISSING_PERMISSIONS: '你没有权限',
        COMPONENT_NOT_PUBLIC: '这按钮不是给你的',
        GUILD_COOLDOWN: '指令冷却中： \`%cooldown%s\`.'
    }
}

module.exports = config;