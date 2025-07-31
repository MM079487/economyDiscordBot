require('dotenv').config();
const fs = require('fs');
const DiscordBot = require('./client/DiscordBot');
const { Client } = require("discord.js");
const keepAlive = require('../server.js');
 
keepAlive();
 

fs.writeFileSync('./terminal.log', '', 'utf-8');
const client = new DiscordBot();

module.exports = client;

client.connectAttemp();

process.on('unhandledRejection', console.error);
process.on('uncaughtException', console.error);

module.exports = client;