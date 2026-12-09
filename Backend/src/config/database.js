const mongoose = require('mongoose')

let cachedPromise = null

async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection
    }

    if (!process.env.MONGO_URL) {
        throw new Error('MONGO_URL is not configured')
    }

    if (!cachedPromise) {
        cachedPromise = mongoose.connect(process.env.MONGO_URL).then((conn) => {
            console.log('Connected to Mongo')
            return conn
        }).catch((error) => {
            cachedPromise = null
            throw error
        })
    }

    return cachedPromise
}

module.exports = connectDB
