const { Router } = require('express')
const {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
} = require('../controller/auth.controller')
const { authMiddleware } = require('../middlewares/auth.middleware')

const authRouter = Router()

authRouter.post('/register', registerUserController)
authRouter.post('/login', loginUserController)
authRouter.post('/logout', logoutUserController)
authRouter.get('/me', authMiddleware, getMeController)

module.exports = authRouter
