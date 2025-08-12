const mongoose = require('mongoose');
const timestamp = require('mongoose-timestamp')
const mongoosePaginate2 = require('mongoose-paginate-v2')
const setupSchema = new mongoose.Schema({
    symbol: { type: String, required: true },
    side : {type : String , required : true},
    timeframe: { type: String, required: true },
    candleSize: { type: Number, required: true },
    candleColor: { type: String },
    fpPercent: { type: Number, required: true },
    candleActive: { type: Number, required: true },
    expire: { type: Date, required: true },
    failedCondition: { type: Number, required: true },
    ema: { type: Number, required: true },
    alphaOpen: { type: Number },
    fp: { type: Number },
    conditionChecked : {type : Boolean}
}).plugin(timestamp, mongoosePaginate2)

const Setup = mongoose.model('setup', setupSchema)
module.exports = Setup
