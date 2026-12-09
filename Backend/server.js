require('dotenv').config()
const app = require('./src/app')
const connectDB = require('./src/config/database')
const invokeGeminiAI = require('./src/services/ai.service')
const { resume, jobDescription, selfDescription } = require('./src/services/temp')
const generateInterviewReport = require('./src/services/ai.service')

connectDB()
generateInterviewReport({ resume, jobDescription, selfDescription })

app.listen(3000, () => {
    console.log('Server running on 3000')
})