import dotenv from "dotenv";
dotenv.config();

import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

console.log("Google api key", process.env.GOOGLE_API_KEY);

export class AIService {
  static async generatePasswordFeedback(password) {
    try {
      const { text } = await generateText({
        model: google("gemini-2.5-flash-lite"),
        prompt: `Produce exactly one secure password (ONLY the password, no explanation). Rules: 16 characters long; at least 1 uppercase letter, 1 lowercase letter, 1 digit, and 2 special characters from !@#$%&*()-_=+; avoid ambiguous characters (I l 1 O 0); no spaces; return as a single word.`,
      });
      return text;
    } catch (error) {
      console.error("AI password feedback error:", error);
      return "Unable to analyze password strength at this time.";
    }
  }

  static async generateProductDescription(productData) {
    try {
      const { text } = await generateText({
        model: google("gemini-2.5-flash-lite"),
        system:
          "You are a financial product expert. Generate a compelling, informative product description for investment products. Keep it professional and highlight key benefits.",

        prompt: `Generate a product description for: ${productData.name}, Type: ${productData.investmentType}, Yield: ${productData.annualYield}%, Risk: ${productData.riskLevel}, Tenure: ${productData.tenureMonths} months`,
        max_tokens: 300,
      });
      return text;
    } catch (error) {
      console.error("AI product description error:", error);
      return `A ${productData.investmentType} investment opportunity with ${productData.annualYield}% annual yield and ${productData.riskLevel} risk level.`;
    }
  }

  static async getProductRecommendations(userRiskAppetite, availableProducts) {
    try {
      const { text } = await generateText({
        model: google("gemini-2.5-flash-lite"),
        system:
          "You are a financial advisor. Based on the user's risk appetite and available products, recommend the top 3 products with brief explanations. Focus on risk-return alignment.",
        prompt: `User risk appetite: ${userRiskAppetite}. Available products: ${JSON.stringify(
          availableProducts.slice(0, 10)
        )}`,
        max_tokens: 300,
      });
      return text;
    } catch (error) {
      console.error("AI product recommendations error:", error);
      return "Unable to generate recommendations at this time. Please browse our products manually.";
    }
  }

  static async generatePortfolioInsights(investments) {
    try {
      const { text } = await generateText({
        model: google("gemini-2.5-flash-lite"),
        system:
          "You are a portfolio analyst. Analyze the user's investment portfolio and provide insights about risk distribution, diversification, and potential improvements. Be concise and actionable.",

        prompt: `Analyze this portfolio: ${JSON.stringify(investments)}`,

        max_tokens: 300,
      });
      return text;
    } catch (error) {
      console.error("AI portfolio insights error:", error);
      return "Portfolio analysis temporarily unavailable. Your investments are being tracked and managed.";
    }
  }

  static async summarizeTransactionErrors(userId, errorLogs) {
    try {
      const { text } = await generateText({
        model: google("gemini-2.5-flash-lite"),
        system:
          "You are a system administrator. Analyze transaction error logs and provide a summary of common issues and suggested solutions. Be technical but user-friendly.",

        prompt: `Summarize these error logs for user ${userId}: ${JSON.stringify(
          errorLogs
        )}`,
        max_tokens: 300,
      });
      return text;
    } catch (error) {
      console.error("AI error summarization error:", error);
      return "Error analysis temporarily unavailable. Please contact support if you experience issues.";
    }
  }
}
