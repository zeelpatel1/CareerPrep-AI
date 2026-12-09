const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const userModel = require('../models/user.model')
const tokenBlacklistModel = require('../models/blacklist.model')
const { extractToken, getJwtSecret } = require('../middlewares/auth.middleware')

const TOKEN_MAX_AGE_MS = 24 * 60 * 60 * 1000
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function getCookieOptions() {
    const isCrossSiteHttps = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)
    return {
        httpOnly: true,
        sameSite: isCrossSiteHttps ? 'none' : 'lax',
        secure: isCrossSiteHttps,
        maxAge: TOKEN_MAX_AGE_MS
    }
}

function sanitizeUser(user) {
    return {
        id: user._id,
        username: user.username,
        email: user.email
    }
}

function sendAuthResponse(res, statusCode, message, user) {
    const token = jwt.sign(
        { id: user._id, username: user.username },
        getJwtSecret(),
        { expiresIn: '1d' }
    )

    res.cookie('token', token, getCookieOptions())

    return res.status(statusCode).json({
        message,
        user: sanitizeUser(user),
        token
    })
}

async function registerUserController(req, res) {
    try {
        const { username, email, password } = req.body || {}

        if (
            typeof username !== 'string' || !username.trim() ||
            typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || !password
        ) {
            return res.status(400).json({
                message: 'Please provide username, email, and password'
            })
        }

        const normalizedUsername = username.trim()
        const normalizedEmail = email.trim().toLowerCase()

        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                message: 'Please provide a valid email address'
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must be at least 6 characters long'
            })
        }

        const existingUser = await userModel.findOne({
            $or: [{ username: normalizedUsername }, { email: normalizedEmail }]
        })

        if (existingUser) {
            const message = existingUser.email === normalizedEmail
                ? 'Account already exists with this email address'
                : 'Username already taken'

            return res.status(409).json({ message })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await userModel.create({
            username: normalizedUsername,
            email: normalizedEmail,
            password: hashedPassword
        })

        return sendAuthResponse(res, 201, 'User registered successfully', user)
    } catch (error) {
        if (error && error.code === 11000) {
            const duplicateField = Object.keys(error.keyPattern || {})[0]
            const message = duplicateField === 'email'
                ? 'Account already exists with this email address'
                : 'Username already taken'
            return res.status(409).json({ message })
        }

        console.error('Register error:', error)
        return res.status(500).json({
            message: 'Internal server error'
        })
    }
}

async function loginUserController(req, res) {
    try {
        const { email, username, password } = req.body || {}

        const hasEmail = typeof email === 'string' && email.trim().length > 0
        const hasUsername = typeof username === 'string' && username.trim().length > 0

        if ((!hasEmail && !hasUsername) || typeof password !== 'string' || !password) {
            return res.status(400).json({
                message: 'Please provide email or username and password'
            })
        }

        const query = hasEmail
            ? { email: email.trim().toLowerCase() }
            : { username: username.trim() }

        const user = await userModel.findOne(query)

        if (!user) {
            return res.status(401).json({
                message: 'Invalid credentials'
            })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Invalid credentials'
            })
        }

        return sendAuthResponse(res, 200, 'User logged in successfully', user)
    } catch (error) {
        console.error('Login error:', error)
        return res.status(500).json({
            message: 'Internal server error'
        })
    }
}

async function logoutUserController(req, res) {
    try {
        const token = extractToken(req)

        if (token) {
            try {
                await tokenBlacklistModel.create({ token })
            } catch (error) {
                if (!error || error.code !== 11000) {
                    throw error
                }
            }
        }

        const { maxAge, ...clearCookieOptions } = getCookieOptions()
        res.clearCookie('token', clearCookieOptions)

        return res.status(200).json({
            message: 'User logged out successfully'
        })
    } catch (error) {
        console.error('Logout error:', error)
        return res.status(500).json({
            message: 'Internal server error'
        })
    }
}

async function getMeController(req, res) {
    try {
        const user = await userModel.findById(req.user.id).select('-password')

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        return res.status(200).json({
            user: sanitizeUser(user)
        })
    } catch (error) {
        console.error('Get me error:', error)
        return res.status(500).json({
            message: 'Internal server error'
        })
    }
}

module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}