import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import logger from '../utils/logger.js';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

/**
 * Generates a structured learning roadmap using Gemini AI.
 * Implements a prioritized fallback mechanism across multiple models.
 * @param {string} topic - The subject to generate a roadmap for.
 * @param {string} level - Skill level (Beginner, Intermediate, Advanced).
 * @returns {Promise<Array>} - Array of main topics.
 */
export const generateRoadmapAI = async (topic, level = 'Beginner') => {
  // Corrected prioritized model fallback
const modelsToTry = [
  'gemini-2.5-flash',           // works, you already tested successfully
  'gemini-2.5-pro',             // another strong option
  'gemini-2.0-flash',           // older version, fallback
  'gemini-2.0-flash-001'        // fallback if others fail
];
  
  let lastError = null; 

  for (const modelName of modelsToTry) {
    try {
      logger.info(`Generating roadmap with model: "${modelName}" for topic: "${topic}"`);
      const model = genAI.getGenerativeModel({ model: modelName });
      
      const prompt = `Create a structured learning roadmap for the topic "${topic}" at a "${level}" level. 
      Return ONLY a valid JSON object with a single root key "mainTopics" which is an array of objects. 
      Each object in the array should represent a main topic and have the following structure:
      - name: string (The name of the main topic)
      - order: number (The logical order of the topic starting from 1)
      - difficulty: string (e.g., "Beginner", "Intermediate", "Advanced")
      - subtopics: array of objects, where each object has:
        - name: string (The name of the subtopic)
        - description: string (A brief description of what to learn)
        - estimatedTime: string (e.g., "2 hours", "1 week")
      
      IMPORTANT: Return ONLY the JSON object. No conversational text. No markdown formatting.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const content = response.text();
      
      if (!content) {
        throw new Error('AI returned an empty response.');
      }

      // Robust JSON extraction
      let jsonContent = content;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonContent = jsonMatch[0];
      }

      const parsedData = JSON.parse(jsonContent);
      
      if (!parsedData.mainTopics || !Array.isArray(parsedData.mainTopics)) {
          throw new Error('Invalid JSON structure: Missing "mainTopics" array.');
      }
      
      logger.info(`Roadmap successfully generated using ${modelName}`);
      return parsedData.mainTopics;

    } catch (error) {
      logger.warn(`Model ${modelName} failed: ${error.message}`);
      lastError = error;
      continue;
    }
  }

  // All models failed
  logger.error('All Gemini fallback models exhausted.');
  throw new Error(`AI Roadmap Generation Failed: ${lastError?.message || 'Unknown Error'}`);
};
