"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeChat = void 0;
const generative_ai_1 = require("@google/generative-ai");
const db_1 = __importDefault(require("../config/db"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const genAI = new generative_ai_1.GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const analyzeChat = async (memberId, chatHistory) => {
    try {
        const [rows] = await db_1.default.execute("SELECT communication, analysis_result FROM context WHERE member_id = ? AND analysis_result IS NOT NULL ORDER BY created_at DESC LIMIT 20", [memberId]);
        const fewShotExamples = rows
            .filter((row) => {
            try {
                let result = row.analysis_result;
                if (typeof result === "string") {
                    result = JSON.parse(result);
                }
                if (!result || !result.sentences)
                    return false;
                return result.sentences.some((s) => s.interest_weight > 7);
            }
            catch (e) {
                return false;
            }
        })
            .slice(0, 3);
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            generationConfig: { responseMimeType: "application/json" }
        });
        let prompt = `You are an expert romantic interest analyzer. Your task is to analyze a given chat conversation and provide deep insights into the level of interest, effort, and courage shown by the speaker.

For EACH sentence in the conversation, you must provide:
- text: The original sentence text.
- interest_weight: 0-10
- expression_weight: 0-10
- courage_percentage: 0-100%
- reasoning: A brief explanation.

Also provide overall metrics:
- push_pull_score: 0 to 10. 5 is balanced.
- vibe_keywords: Array of 3-5 key words.
- overall_chance: 0-100%
- advice: Practical advice.
- replies: humor, sincere, flirty.

Output MUST be valid JSON matching the specified structure.

`;
        if (fewShotExamples.length > 0) {
            prompt += "### Past High-Interest Examples for Reference (Few-Shot):\n";
            fewShotExamples.forEach((ex, index) => {
                const resultStr = typeof ex.analysis_result === "string" ? ex.analysis_result : JSON.stringify(ex.analysis_result);
                prompt += `\nExample ${index + 1}:\nInput: ${ex.communication}\nOutput: ${resultStr}\n`;
            });
            prompt += "\n";
        }
        const chatInput = Array.isArray(chatHistory) ? chatHistory.join("\n") : chatHistory;
        prompt += `### Current Chat History to Analyze:\n${chatInput}\n\n### Analysis Result (JSON):`;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        try {
            return JSON.parse(text);
        }
        catch (parseError) {
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            throw new Error("Invalid AI response format from Gemini");
        }
    }
    catch (error) {
        console.error("AI Analysis Service Error:", error);
        throw error;
    }
};
exports.analyzeChat = analyzeChat;
