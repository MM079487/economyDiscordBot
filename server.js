const express = require('express');
const { success } = require('./src/utils/Console');
const server = express();
const cardPack = require("./src/schemas/cardPack");
const userProfile = require("./src/schemas/userProfile");
const getUserProfile = require('./src/functions/economy/getUserProfile');
const client = require("./src/index.js");
const card = require('./src/schemas/card.js');


const htmlPath = __dirname + "/views/index.html"

server.set("view engine", "ejs")

server.all('/', (req, res) => {
  res.sendFile(htmlPath)
})


server.get("/user/:id", async (req, res) => {
  const params = req.params
  const userId = params.id
  const selectedUserProfile = await getUserProfile(userId)
  const cardsList = await card.find({})
  const cardPacks = await cardPack.find({})

  try {
    res.render("user", { data: selectedUserProfile, cardsList: cardsList, cardPacks: cardPacks })
  } catch (err) {
    res.status(404).send('User not found');
  }


})

function keepAlive() {
  server.listen(3000, () => { success("Server is Ready!") });
}

module.exports = keepAlive;