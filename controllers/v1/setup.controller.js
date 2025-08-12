const axios = require('axios')
const { BINANCE_URL } = require('../../constants/data')
const SetupService = require('../../services/v1/setup.service')

class SetupController {

    constructor(bot) {
        this.setupService = SetupService
        this.phase1 = this.phase1.bind(this)
        this.phase2 = this.phase2.bind(this)
        this.bot = bot
    }

    #fpCalculator(open, close, FP_percent) {
        const FVG = open + (FP_percent / 100) * (close - open)
        return FVG
    }

    #getCandleColor(open, close) {
        if (parseFloat(close) > parseFloat(open)) {
            return 'LONG'
        } else if (parseFloat(close) < parseFloat(open)) {
            return 'SHORT'
        }
    }

    #candleSize(open, close) {
        return (Math.abs(open - close) / open) * 100
    }

    // async #getCurrentPrice(symbol) {
    //     try {
    //         const response = await axios.get('https://api.binance.com/api/v3/ticker/price', {
    //             params: {
    //                 symbol: symbol.toUpperCase()
    //             }
    //         });
    //         const currentPrice = response.data.price;
    //         console.log(`Current Price of ${symbol}: ${currentPrice}`);
    //         return currentPrice;
    //     } catch (error) {
    //         console.error('Error fetching current price:', error);
    //     }
    // }

    async #checkConditions(setup, close, low, high) {
        if (!setup.conditionChecked) {
            if (setup.failedCondition == 0) {
                if (setup.candleColor == 'LONG') {
                    if (close < setup.alphaOpen) {
                        await this.setupService.deleteById(setup._id)
                    } else {
                        this.setupService.updateOneById(setup._id, { conditionChecked: true })
                        this.#EMACondition(setup, close, low, high)
                    }
                } else if (setup.candleColor == 'SHORT') {
                    if (close > setup.alphaOpen) {
                        await this.setupService.deleteById(setup._id)
                    } else {
                        this.setupService.updateOneById(setup._id, { conditionChecked: true })
                        this.#EMACondition(setup, close, low, high)
                    }
                }
            } else if (setup.failedCondition == 1) {
                if (setup.candleColor == 'LONG') {
                    if (low < setup.alphaOpen) {
                        await this.setupService.deleteById(setup._id)
                    } else {
                        this.setupService.updateOneById(setup._id, { conditionChecked: true })
                        this.#EMACondition(setup, close, low, high)
                    }
                } if (setup.candleColor == 'SHORT') {
                    if (high > setup.alphaOpen) {
                        await this.setupService.deleteById(setup._id)
                    } else {
                        this.setupService.updateOneById(setup._id, { conditionChecked: true })
                        this.#EMACondition(setup, close, low, high)
                    }
                }
            } else if (setup.failedCondition == 2) {
                this.setupService.updateOneById(setup._id, { conditionChecked: true })
                this.#EMACondition(setup, close, low, high)
            }
        } else {
            this.#EMACondition(setup, close, low, high)
        }
    }

    #calculateEMA(closingPrices, period) {
        const k = 2 / (period + 1);
        let ema = closingPrices[0];
        for (let i = 1; i < closingPrices.length; i++) {
            ema = (closingPrices[i] * k) + (ema * (1 - k));
        }
        return ema;
    }

    async #EMACondition(setup, close, low, high) {
        if (setup.ema == 0) {
            this.bot.sendMessage(95450379, `TRADE${setup}`)
        } else {
            try {
                const response = await axios.get(BINANCE_URL, {
                    params: {
                        symbol: setup.symbol.toUpperCase(),
                        interval: '15m',//4h always
                        limit: setup.ema
                    }
                })
                const candlesticks = response.data;
                const closingPrices = candlesticks.map(candle => parseFloat(candle[4]))
                const ema = this.#calculateEMA(closingPrices, setup.ema)
                if (setup.candleColor == 'LONG') {
                    if (high > ema) {
                        this.bot.sendMessage(95450379, `TRADE${setup}`)
                    }
                } else if (setup.candleColor == 'SHORT') {
                    if (low < ema) {
                        this.bot.sendMessage(95450379, `TRADE${setup}`)
                    }
                }
            }
            catch (_) {
                console.log('ema errors ')
            }
        }
    }


    async phase1(timeFrame) {
        try {
            const setups = await this.setupService.getAllByFilter({ fp: { $exists: false } })
            for (const setup of setups) {
                const isExpired = timeStamp.isExpired(setup.expire)
                if (isExpired) {
                    await this.setupService.deleteById(setup._id)
                    setup.symbol = null
                }
                if (setup.symbol != null) {
                    const response = await axios.get(BINANCE_URL, {
                        params: {
                            symbol: setup.symbol.toUpperCase(),
                            interval: timeFrame,
                            limit: 2
                        }
                    })
                    const candlesticks = response.data
                    const [openTime, open, high, low, close, volume, closeTime, quoteAssetVolume,
                        numberOfTrades, takerBuyBaseAssetVolume, takerBuyQuoteAssetVolume, ignore] = candlesticks[0]
                    
                    
                        const candleColor = this.#getCandleColor(open, close)

                        if (candleColor == setup.side.toUpperCase()) {
                            const candleSize = this.#candleSize(open, close)
                            if (setup.candleSize <= candleSize) {
                                let fp = this.#fpCalculator(parseFloat(open), parseFloat(close), setup.fpPercent)
                                await this.setupService.updateOneById(setup._id, { candleColor: candleColor, fp: Math.round(fp), alphaOpen: Math.round(open) })
                                console.log(`${setup._id} this setup has passed phase 1`)
                                this.bot.sendMessage(95450379,
                                    `FVG alert
                                    Pair : ${setup.symbol}
                                    Candle Color : ${candleColor}
                                    Timeframe : ${setup.timeframe}
                                    Position : ${candleColor}
                                    fpPercent : ${setup.fpPercent}
                                    Fvg point : ${fp}`)
                            }
                        }
                }
            }
        } catch (_) {
            console.log('phase1 errors')
        }
    }


    async phase2() {//only 4 hours
        const setups = await this.setupService.getAllByFilter({ fp: { $exists: true } })
        for (const setup of setups) {
            const response = await axios.get(BINANCE_URL, {
                params: {
                    symbol: setup.symbol.toUpperCase(),
                    interval: '15m',//4h always
                    limit: 2
                }
            })
            const candlesticks = response.data
            const [openTime, open, high, low, close, volume, closeTime, quoteAssetVolume,
                numberOfTrades, takerBuyBaseAssetVolume, takerBuyQuoteAssetVolume, ignore] = candlesticks[0]
            if (setup.candleActive == 1) {
                if (setup.fp < high && setup.fp > low) {
                    this.#checkConditions(setup, close, low, high)
                }
            } else if (setup.candleActive == 0) {
                if (setup.candleColor == 'LONG') {
                    if (setup.fp > close && setup.fp < open) {
                        this.#checkConditions(setup, close, low, high)
                    }
                } else if (setup.candleColor == 'SHORT') {
                    if (setup.fp < close && setup.fp > open) {
                        this.#checkConditions(setup, close, low, high)
                    }
                }
            }
        }
    }
}

module.exports = SetupController






//? telegram send message 
//?first conditions
//?second ema