const express = require('express');
const { success } = require('./src/utils/Console');
const server = express();
 
server.all('/', (req, res) => {
  res.send(`OK`)
})
 
function keepAlive() {
  server.listen(3000, () => { success("Server is Ready!") });
}
 
module.exports = keepAlive;