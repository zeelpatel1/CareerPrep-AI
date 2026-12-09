const express = require('express')
const cookieParser = require('cookie-parser')

const app = express()

const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173'
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', allowedOrigin)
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

const authRouter = require('./routes/auth.routes')
const interviewRouter = require('./routes/interview.routes')

app.use('/api/auth', authRouter)
app.use('/api/interview', interviewRouter)

module.exports = app
