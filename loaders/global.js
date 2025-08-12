const config = require('config')
const timeStamp = require('../utils/timeStamp')

module.exports.setData = () => {
    global.config = config
    global.timeStamp = timeStamp
}