const { GoogleGenAI } = require('@google/genai')
const { z } = require('zod')
const { zodToJsonSchema } = require('zod-to-json-schema')

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
});

async function invokeGeminiAI() {
    const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: "hello gemini! Explain what is interview"
    })
    console.log(response.text)
}

const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 to 100 indicating how well the candidate's profile matchs the job description."),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in interview "),
        intention: z.string().describe("The intention of interview behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Technical question that can be asked in the interview along with their intention and how to answer them"),
    behaviouralQuestion: z.array(z.object({
        question: z.string().describe("The technical question can be asked in interview "),
        intention: z.string().describe("The intention of interview behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Behavioural question that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum(["low", "medium", "high"]).describe("The severity of the skill gap")
    })).describe("List of skills gaps in the candidate's profile alogn with their severity"),
    preprationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the prepartion plan, e.g. data structure, system design, mock intervies"),
        tasks: z.array().describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book")
    })).describe("A day wise preparation plan for the candidate to follow in order to prepare for the interview effectively")
})

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {

    const prompt = `
    Generate an interview report for a candidate with following details:
    Resume:${resume}
    Self Description:${selfDescription}
    Job Descritption:${jobDescription}
    `

    const res = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: zodToJsonSchema(interviewReportSchema),

        }
    })

    return (JSON.parse(res.text))
}

module.exports = generateInterviewReport