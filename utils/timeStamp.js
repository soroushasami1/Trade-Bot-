module.exports = {
    hourlyTimeStamp: (hours) => {
        const nextHours = Date.now() + hours * 60 * 60 * 1000
        return nextHours
    },
    dailyTimeStamp: (days) => {
        
    },
    isExpired : (timeStamp)=> {
        const now = Date.now()
        if (now > timeStamp) {
            return true
        }
        return false
    }
}