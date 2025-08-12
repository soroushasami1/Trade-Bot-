const [global, mongoose] = [require('./global'), require('./mongoose')]

module.exports.load = ()=> {
    global.setData()
    mongoose.connect()
}