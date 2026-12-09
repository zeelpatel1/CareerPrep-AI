const express = require('express')
const cookieParser = require('cookie-parser')
const mongoose = require('mongoose')
const connectDB = require('./config/database')

const app = express()
app.set('trust proxy', 1)

function getAllowedOrigins() {
    const configured = (process.env.CLIENT_URL || 'http://localhost:5173')
        .split(',')
        .map((origin) => origin.trim().replace(/\/+$/, ''))
        .filter(Boolean)
    return configured
}

app.use((req, res, next) => {
    const allowedOrigins = getAllowedOrigins()
    const requestOrigin = req.headers.origin

    if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
        res.header('Access-Control-Allow-Origin', requestOrigin)
    } else if (allowedOrigins.length > 0) {
        res.header('Access-Control-Allow-Origin', allowedOrigins[0])
    }

    res.header('Vary', 'Origin')
    res.header('Access-Control-Allow-Credentials', 'true')
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization')
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204)
    }
    return next()
})

app.use(express.json())
app.use(cookieParser())

app.get('/', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'interview-prep-backend' })
})

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'interview-prep-backend' })
})

app.use('/api', async (req, res, next) => {
    if (mongoose.connection.readyState !== 1 && process.env.MONGO_URL) {
        try {
            await connectDB()
        } catch (error) {
            console.error('Database connection error:', error)
            return res.status(500).json({ message: 'Database connection failed' })
        }
    }
    return next()
})

const authRouter = require('./routes/auth.routes')
const interviewRouter = require('./routes/interview.routes')

app.use('/api/auth', authRouter)
app.use('/api/interview', interviewRouter)

module.exports = app
