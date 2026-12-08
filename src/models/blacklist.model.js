const mongoose = require('mongoose')

const tokenBlacklistSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [true, 'token is required to be added in blacklist'],
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 86400
    }
})

const tokenBlacklistModel = mongoose.model('blacklistTokens', tokenBlacklistSchema)

module.exports = tokenBlacklistModel
