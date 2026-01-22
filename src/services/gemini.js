import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export const generateLecturePlan = async (subjectName) => {
  try {
    console.log("Attempting to connect to AI...");
    
    // Updated Prompt: Explicitly asks for 5 Units and "Latest" trends
    const prompt = `
      Act as a modern university curriculum designer.
      Action: Create a comprehensive lecture plan for the subject: "${subjectName}".
      Requirement: The plan MUST have exactly 5 UNITS covering the latest trends and modern technologies.
      
      Format: Return valid JSON only. No markdown.
      Structure:
      {
        "subject": "${subjectName}",
        "units": [
          {
            "unitNumber": 1,
            "unitTitle": "Unit Name",
            "topics": [
              { "topicName": "Topic 1", "suggestedPPTs": 1 },
              { "topicName": "Topic 2", "suggestedPPTs": 2 }
            ]
          }
        ]
      }
    `;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    
    return JSON.parse(cleanText);

  } catch (error) {
    console.warn("AI Connection Failed. Using 5-Unit Smart Simulation.");
    
    // --- 5-UNIT SMART SIMULATION ---
    // This generates 5 units dynamically to match your request
    return {
      subject: subjectName,
      units: [
        {
          unitNumber: 1,
          unitTitle: `Fundamentals & Modern Ecosystem of ${subjectName}`,
          topics: [
            { topicName: `Evolution and Latest Standards in ${subjectName}`, suggestedPPTs: 1 },
            { topicName: `Core Architecture and Design`, suggestedPPTs: 2 },
            { topicName: `Setting up the Modern Environment`, suggestedPPTs: 1 }
          ]
        },
        {
          unitNumber: 2,
          unitTitle: `Core Concepts & Algorithms`,
          topics: [
            { topicName: `Key Terminologies and Syntax`, suggestedPPTs: 2 },
            { topicName: `Data Flow and Logic Building`, suggestedPPTs: 2 },
            { topicName: `Optimizing Performance`, suggestedPPTs: 1 }
          ]
        },
        {
          unitNumber: 3,
          unitTitle: `Advanced Techniques & Best Practices`,
          topics: [
            { topicName: `Industry Standard Design Patterns`, suggestedPPTs: 2 },
            { topicName: `Security Vulnerabilities and Fixes`, suggestedPPTs: 1 },
            { topicName: `Debugging and Testing Strategies`, suggestedPPTs: 2 }
          ]
        },
        {
          unitNumber: 4,
          unitTitle: `Real-world Applications & Case Studies`,
          topics: [
            { topicName: `Case Study: Implementation in Big Tech`, suggestedPPTs: 1 },
            { topicName: `Integration with Cloud & AI`, suggestedPPTs: 2 },
            { topicName: `Scalability and Microservices`, suggestedPPTs: 1 }
          ]
        },
        {
          unitNumber: 5,
          unitTitle: `Future Trends & Research Scope`,
          topics: [
            { topicName: `Upcoming Features in ${subjectName} (2025-2026)`, suggestedPPTs: 1 },
            { topicName: `Research Opportunities`, suggestedPPTs: 1 },
            { topicName: `Capstone Project Ideas`, suggestedPPTs: 1 }
          ]
        }
      ]
    };
  }
};
// ... existing code above ...

// NEW: Function to Grade the PPT Content
export const assessQuality = async (topicName, contentSummary) => {
  try {
    // If no content provided, return a default low score
    if (!contentSummary || contentSummary.length < 10) {
      return { score: 0, feedback: "Content too short to analyze." };
    }

    const prompt = `
      You are a strict academic Quality Assurance auditor.
      Task: Evaluate the quality of a PPT for the topic: "${topicName}".
      Faculty Input Summary: "${contentSummary}"
      
      Criteria:
      1. Relevance to the topic.
      2. Depth of explanation.
      
      Format: Return JSON only.
      {
        "score": (integer 0-100),
        "feedback": "One sentence specific critique."
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    
    return JSON.parse(cleanText);

  } catch (error) {
    console.warn("AI Grading Failed. Using Simulation.");
    // Simulation fallback if AI fails
    return {
      score: 85,
      feedback: "Simulated: Good coverage of key points, but could use more real-world examples."
    };
  }
};