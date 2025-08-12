const Setup = require('../../models/setup.model')

class SetupService {

    constructor() { }

    async add(setup) {
        const newSetup = new Setup(setup)
        return await newSetup.save()
    }

    async updateOneById(id, data) {
        return await Setup.findByIdAndUpdate(id , data)
    }

    async updateOneByFilter(account, data) {

    }

    async deleteById(id) {
        return await Setup.findByIdAndDelete(id)
    }

    async deleteByFilter(filter){

    }

    async getAll() {
        const setups = await Setup.find()
        return setups
    }

    async getOneByFilter(filter) {
        const setup = await Setup.findOne(filter);
        return setup;
    }

    async getOneById(id) {
        const setup = await Setup.findById(id)
        return setup
    }

    async getOneByFilter(filter) {
        const setup = await Setup.findOne(filter)
        return setup
    }

    async getAllByFilter(filter) {
        const setups = await Setup.find(filter);
        return setups;
    }

}

module.exports = new SetupService()