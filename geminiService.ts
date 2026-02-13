
import { GoogleGenAI } from "@google/genai";
import { LeaveRequest, Staff } from "./types";

/**
 * Generates HR insights and recommendations based on leave requests and staff data.
 * Uses gemini-3-pro-preview for tasks involving data analysis and reasoning.
 */
export const getHRInsights = async (requests: LeaveRequest[], staff: Staff[]): Promise<string> => {
  // Always instantiate the GoogleGenAI client right before use to ensure correct configuration.
  // Using the mandatory named parameter for the API key.
  const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

  const prompt = `
    Analyze the following leave data for Machabeng International College and provide a concise summary report.
    
    Data Context:
    - Staff Count: ${staff.length}
    - Total Requests: ${requests.length}
    - Pending Requests: ${requests.filter(r => r.status === 'PENDING').length}
    - Approved Requests: ${requests.filter(r => r.status === 'APPROVED').length}
    
    Recent Requests:
    ${requests.slice(0, 5).map(r => `- ${r.staffName} applied for ${r.type} from ${r.startDate} to ${r.endDate} (Status: ${r.status})`).join('\n')}

    Please provide:
    1. A summary of current leave trends.
    2. Any potential staffing risks (e.g., too many people off at once).
    3. Recommendations for HR approval prioritization.
  `;

  try {
    // Correctly calling generateContent with the model name and prompt.
    const response = await ai.models.generateContent({
      // Use gemini-3-pro-preview for complex reasoning tasks as per guidelines.
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        // Define the persona using systemInstruction for better output consistency.
        systemInstruction: "You are a professional AI HR Assistant for Machabeng International College. Provide helpful, data-driven insights.",
      }
    });
    
    // Access the .text property directly (not a method).
    return response.text || "No insights could be generated from the current data.";
  } catch (error) {
    console.error("AI Insight Error:", error);
    return "Unable to generate insights at this time. Please check your data manually.";
  }
};
