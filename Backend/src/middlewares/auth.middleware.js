const jwt = require('jsonwebtoken')
const tokenBlacklistModel = require('../models/blacklist.model')

function getJwtSecret() {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured')
    }
    return process.env.JWT_SECRET
}

function extractToken(req) {
    if (req.cookies && typeof req.cookies.token === 'string' && req.cookies.token) {
        return req.cookies.token
    }

    const authHeader = req.headers && req.headers.authorization
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim() || null
    }

    return null
}

async function authMiddleware(req, res, next) {
    const token = extractToken(req)

    if (!token) {
        return res.status(401).json({
            message: 'Token not provided'
        })
    }

    try {
        const isBlacklisted = await tokenBlacklistModel.findOne({ token })
        if (isBlacklisted) {
            return res.status(401).json({
                message: 'Token is invalid'
            })
        }

        const decoded = jwt.verify(token, getJwtSecret())
        req.user = decoded
        req.token = token
        return next()
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).json({
                message: 'Invalid or expired token'
            })
        }

        console.error('Auth middleware error:', error)
        return res.status(500).json({
            message: 'Internal server error'
        })
    }
}

module.exports = {
    authMiddleware,
    extractToken,
    getJwtSecret
}
