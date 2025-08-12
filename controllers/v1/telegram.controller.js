const cluster = require('cluster')
const telegramBot = require('node-telegram-bot-api')
const configDecoder = require('../../utils/config.decoder')
const telegramConstants = require('../../constants/telegram')
const SetupService = require('../../services/v1/setup.service')

class TelegramController {
    bot
    constructor() {
        this.bot = new telegramBot(configDecoder.decode().TELEGRAM_BOT, { polling: cluster.isMaster })
        this.setupService = SetupService
        this.connect = this.connect.bind(this)
    }

    #setCommands() {
        this.bot.setMyCommands(telegramConstants.COMMANDS)
            .then(() => {
                console.log('commands have been set successfully')
            }).catch((err) => {
                console.log(`Error setting commands , ${err}`)
            })
    }

    async #askQuestion(chatId, question) {
        await this.bot.sendMessage(chatId, question)
        return new Promise((resolve) => {
            this.bot.once('message', (msg) => resolve(msg.text))
        })
    }

    async #waitForMessage(chatId) {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject('Timeout waiting for message'), 200000)//seconds
            this.bot.once('message', (msg) => {
                if (msg.chat.id === chatId) {
                    clearTimeout(timeout)
                    resolve(msg.text)
                }
            })
        })
    }

    #startAction() {
        this.bot.onText(/\/start(?: (\d+))?/, async (msg, match) => {
            const chatId = msg.chat.id
            console.log(chatId)
            this.bot.sendMessage(chatId, telegramConstants.START)
        })
    }

    async #newSetupAction() {
        this.bot.onText(/\/newsetup/, async (msg) => {
            const chatId = msg.chat.id
            try {
                this.bot.sendMessage(chatId, `Please send the following details in one message, each on a new line:
    Symbol
    Side
    Timeframe (e.g., 1d or 4h)
    Candle Size (in number)
    FP Percent (in number)
    Candle Active (0 or 1)
    Expire (in hours)
    Failed Condition (0, 1 or 2)
    EMA (in number)`)

                const answer = await this.#waitForMessage(chatId)
                const lines = answer.split('\n')
                if (lines.length !== 9) {
                    throw new Error('Invalid number of parameters')
                }

                const steps = {
                    symbol: lines[0].trim(),
                    side : lines[1].trim(),
                    timeframe: lines[2].trim(),
                    candleSize: Number(lines[3].trim()),
                    fpPercent: Number(lines[4].trim()),
                    candleActive: Number(lines[5].trim()),
                    expire: timeStamp.hourlyTimeStamp(Number(lines[6].trim())),
                    failedCondition: Number(lines[7].trim()),
                    ema: Number(lines[8].trim()),
                }

                this.setupService.add(steps)
                this.bot.sendMessage(chatId,
                    `Data received:\n` +
                    `Symbol: ${steps.symbol}\n` +
                    `Side: ${steps.side}\n` +
                    `Timeframe: ${steps.timeframe}\n` +
                    `Candle Size: ${steps.candleSize}\n` +
                    `FP Percent: ${steps.fpPercent}\n` +
                    `Candle Active: ${steps.candleActive}\n` +
                    `Expire: ${steps.expire}\n` +
                    `Failed Condition: ${steps.failedCondition}\n` +
                    `EMA: ${steps.ema}`
                )
            } catch (err) {
                this.bot.sendMessage(chatId, 'An error occurred while setting up. Please try again.')
            }
        })
    }



    #editSetupAction() {
        //#LATER
    }

    async #deleteSetupAction() {
        this.bot.onText(/\/deletesetup/, async (msg) => {
            const chatId = msg.chat.id
            try {
                const id = await this.#askQuestion(chatId, 'Please enter the ID')
                await this.setupService.delete(id)
                this.bot.sendMessage(chatId, 'Setup deleted')
            } catch (err) {
                this.bot.sendMessage(chatId, 'Wrong id')
            }
        })
    }

    #getSetups() {
        this.bot.onText(/\/getsetups/, async (msg) => {
            const chatId = msg.chat.id
            try {
                const setups = await this.setupService.getAll()
                this.bot.sendMessage(chatId, setups.length > 0 ? JSON.stringify(setups, null, 2) : 'No setups found.')
            } catch (err) {
                this.bot.sendMessage(chatId, 'Cannot find the setups - call soroush')
            }
        })
    }

    connect() {
        this.#setCommands()
        this.#startAction()
        this.#newSetupAction()
        this.#getSetups()
        this.#deleteSetupAction()
    }

}

module.exports = new TelegramController()

// let response
// setups == [] ? response = 'ok' : response = 'nope'