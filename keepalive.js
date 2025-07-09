const express = require('express');
const { success } = require('./src/utils/Console');
const server = express();
 

const today = new Date()
today.setHours(0, 0, 0, 0)

const seed = today.getTime()

function seededRandom(seed) {
  // Xorshift-like simple hash
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x); // fractional part, always [0, 1)
}

const minWinRate = 0.20
const maxWinRate = 0.70

const randomWinRate = minWinRate + seededRandom(seed) * (maxWinRate - minWinRate);

const htmlPath = __dirname + "/views/index.html"

server.all('/', (req, res) => {
  res.sendFile(htmlPath)
})

function keepAlive() {
  server.listen(3000, () => { success("Server is Ready!") });
}
 
module.exports = keepAlive;