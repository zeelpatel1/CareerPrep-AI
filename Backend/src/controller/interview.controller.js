const mongoose = require('mongoose')
const generateInterviewReport = require('../services/ai.service')
const interviewReportModel = require('../models/interviewReport.model')

function getPDFParse() {
    if (typeof globalThis.DOMMatrix === 'undefined') {
        globalThis.DOMMatrix = class DOMMatrix {
            constructor(init) {
                const values = Array.isArray(init) && init.length >= 6
                    ? init.slice(0, 6)
                    : [1, 0, 0, 1, 0, 0]
                    ;[this.a, this.b, this.c, this.d, this.e, this.f] = values
            }
        }
    }
    const { PDFParse } = require('pdf-parse')
    return PDFParse
}

async function extractResumeText(req) {
    if (req.file && req.file.buffer) {
        const PDFParse = getPDFParse()
        const parser = new PDFParse({ data: req.file.buffer })
        try {
            const parsed = await parser.getText()
            return typeof parsed?.text === 'string' ? parsed.text.trim() : ''
        } finally {
            await parser.destroy()
        }
    }

    if (typeof req.body?.resume === 'string') {
        return req.body.resume.trim()
    }

    return ''
}

function normalizeAIReport(aiReport = {}) {
    const behavioralSource = aiReport.behavioralQuestions || aiReport.behaviouralQuestion || []
    const skillGapSource = aiReport.skillGaps || []
    const planSource = aiReport.preparationPlan || aiReport.preprationPlan || []

    return {
        matchScore: aiReport.matchScore,
        technicalQuestions: Array.isArray(aiReport.technicalQuestions) ? aiReport.technicalQuestions : [],
        behavioralQuestions: Array.isArray(behavioralSource) ? behavioralSource : [],
        skillGaps: Array.isArray(skillGapSource)
            ? skillGapSource.map((gap) => ({
                skills: gap.skills || gap.skill,
                severity: gap.severity
            }))
            : [],
        preparationPlan: Array.isArray(planSource) ? planSource : []
    }
}

async function generateInterviewReportController(req, res) {
    try {
        const { selfDescription, jobDescription } = req.body || {}

        if (typeof jobDescription !== 'string' || !jobDescription.trim()) {
            return res.status(400).json({
                message: 'Job description is required'
            })
        }

        const resumeContent = await extractResumeText(req)
        const normalizedSelfDescription = typeof selfDescription === 'string' ? selfDescription.trim() : ''

        if (!resumeContent && !normalizedSelfDescription) {
            return res.status(400).json({
                message: 'Please provide a resume PDF/text or self description'
            })
        }

        const interviewReportByAI = await generateInterviewReport({
            resume: resumeContent,
            selfDescription: normalizedSelfDescription,
            jobDescription: jobDescription.trim()
        })

        const normalizedReport = normalizeAIReport(interviewReportByAI)

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeContent,
            selfDescription: normalizedSelfDescription,
            jobDescription: jobDescription.trim(),
            ...normalizedReport
        })

        return res.status(201).json({
            message: 'Interview report generated successfully',
            interviewReport
        })
    } catch (error) {
        if (error && (error.name === 'InvalidPDFException' || error.name === 'FormatError')) {
            return res.status(400).json({
                message: 'Invalid PDF file provided'
            })
        }

        console.error('Generate interview report error:', error)
        return res.status(500).json({
            message: 'Failed to generate interview report'
        })
    }
}

async function getAllInterviewReportsController(req, res) {
    try {
        const interviewReports = await interviewReportModel
            .find({ user: req.user.id })
            .sort({ createdAt: -1 })

        return res.status(200).json({
            message: 'Interview reports fetched successfully',
            interviewReports
        })
    } catch (error) {
        console.error('Get interview reports error:', error)
        return res.status(500).json({
            message: 'Failed to fetch interview reports'
        })
    }
}

async function getInterviewReportByIdController(req, res) {
    try {
        const { interviewId } = req.params

        if (!mongoose.Types.ObjectId.isValid(interviewId)) {
            return res.status(400).json({
                message: 'Invalid interview report ID'
            })
        }

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewId,
            user: req.user.id
        })

        if (!interviewReport) {
            return res.status(404).json({
                message: 'Interview report not found'
            })
        }

        return res.status(200).json({
            message: 'Interview report fetched successfully',
            interviewReport
        })
    } catch (error) {
        console.error('Get interview report error:', error)
        return res.status(500).json({
            message: 'Failed to fetch interview report'
        })
    }
}

async function deleteInterviewReportController(req, res) {
    try {
        const { interviewId } = req.params

        if (!mongoose.Types.ObjectId.isValid(interviewId)) {
            return res.status(400).json({
                message: 'Invalid interview report ID'
            })
        }

        const deletedReport = await interviewReportModel.findOneAndDelete({
            _id: interviewId,
            user: req.user.id
        })

        if (!deletedReport) {
            return res.status(404).json({
                message: 'Interview report not found'
            })
        }

        return res.status(200).json({
            message: 'Interview report deleted successfully'
        })
    } catch (error) {
        console.error('Delete interview report error:', error)
        return res.status(500).json({
            message: 'Failed to delete interview report'
        })
    }
}

module.exports = {
    generateInterviewReportController,
    getAllInterviewReportsController,
    getInterviewReportByIdController,
    deleteInterviewReportController
}
