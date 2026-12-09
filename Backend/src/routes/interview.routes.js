const express = require('express')
const { authMiddleware } = require('../middlewares/auth.middleware')
const upload = require('../middlewares/file.middleware')
const {
    generateInterviewReportController,
    getAllInterviewReportsController,
    getInterviewReportByIdController,
    deleteInterviewReportController
} = require('../controller/interview.controller')

const interviewRouter = express.Router()

function uploadResumeMiddleware(req, res, next) {
    upload.single('resume')(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                message: err.message || 'File upload failed'
            })
        }
        return next()
    })
}

interviewRouter.post('/', authMiddleware, uploadResumeMiddleware, generateInterviewReportController)
interviewRouter.get('/', authMiddleware, getAllInterviewReportsController)
interviewRouter.get('/:interviewId', authMiddleware, getInterviewReportByIdController)
interviewRouter.delete('/:interviewId', authMiddleware, deleteInterviewReportController)

module.exports = interviewRouter
