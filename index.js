const cron = require('node-cron')
const loaders = require('./loaders/index')
loaders.load()

const TelegramController = require('./controllers/v1/telegram.controller')
TelegramController.connect()

const SetupController = require('./controllers/v1/setup.controller')
const setupController = new SetupController(TelegramController.bot)

// cron.schedule('32 3,7,11,15,19,23 * * *', () => {
//     setupController.phase1('4h')
// })
// cron.schedule('32 3 * * *', () => {
//     setupController.phase1('1d')
// })
// cron.schedule('33 3,7,11,15,19,23 * * *', () => {
//     setupController.phase2()
// })


cron.schedule('15,30,45,0 * * * *', () => {
    setupController.phase1('15m')
})
cron.schedule('16,32,46,1 * * * *', () => {
    console.log('phase 2 -------')
    setupController.phase2()
})

console.log(process.NODE_ENV)

console.log('server is running')
