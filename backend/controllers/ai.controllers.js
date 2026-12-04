import { GoogleGenAI } from "@google/genai";
import Product from "../models/product.model.js";

export const askStoreAssistant = async (req, res) => {
    try {
        const { question } = req.body;

        if (!question || !question.trim()) {
            return res.status(400).json({ 
                success: false, 
                message: "Please provide a question." 
            });
        }

        // 1. RETRIEVAL: Fetch live product catalog from MongoDB
        const products = await Product.find({}).select("name price createdAt -_id");

        const catalogContext = products.length > 0
            ? products.map((p, idx) => `${idx + 1}. ${p.name} - $${p.price}`).join("\n")
            : "The store currently has no products in inventory.";

        // 2. AUGMENTED GENERATION: Call Gemini with MongoDB context
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        const prompt = `You are a helpful AI shopping assistant for an e-commerce Product Store.
Answer the customer's question using ONLY the live store inventory provided below. 
Keep your response concise, friendly, and accurate. If the user asks about products not in the list, politely state that they are currently unavailable.

Live Store Inventory:
${catalogContext}

Customer Question: ${question}`;

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt,
        });

        res.status(200).json({
            success: true,
            answer: response.text,
        });
    } catch (error) {
        console.error("Error in AI Assistant:", error.message);
        res.status(500).json({ 
            success: false, 
            message: "Failed to generate AI response." 
        });
    }
};