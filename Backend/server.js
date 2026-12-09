require('dotenv').config()
const app = require('./src/app')
const connectDB = require('./src/config/database')

const PORT = process.env.PORT || 3000

connectDB().catch((error) => {
    console.error('Initial MongoDB connection failed:', error)
})

app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`)
})
