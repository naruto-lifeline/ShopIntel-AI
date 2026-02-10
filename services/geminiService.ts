import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ProductAnalysis } from "../types";

// Schema definition for structured output
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    productName: { type: Type.STRING, description: "The full name of the product identified." },
    category: { type: Type.STRING, description: "The product category (e.g., Smartphones, Fashion)." },
    description: { type: Type.STRING, description: "A brief 2-sentence summary." },
    aiScore: { type: Type.NUMBER, description: "Score out of 10." },
    verdict: { type: Type.STRING, description: "Buy, Wait, or Avoid." },
    pros: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Top 3 strengths."
    },
    cons: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Top 3 weaknesses."
    },
    priceRange: {
      type: Type.OBJECT,
      properties: {
        min: { type: Type.NUMBER },
        max: { type: Type.NUMBER },
        currency: { type: Type.STRING }
      },
      required: ["min", "max", "currency"]
    },
    listings: {
      type: Type.ARRAY,
      description: "Extracted pricing.",
      items: {
        type: Type.OBJECT,
        properties: {
          storeName: { type: Type.STRING, description: "e.g., Amazon, Flipkart" },
          price: { type: Type.NUMBER, description: "The exact price found." },
          currency: { type: Type.STRING },
          inStock: { type: Type.BOOLEAN },
          link: { type: Type.STRING, description: "The specific source URL from the provided list. Leave empty if no direct store match." }
        },
        required: ["storeName", "price", "currency", "inStock", "link"]
      }
    },
    featureRatings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          feature: { type: Type.STRING, description: "Feature name (e.g., Battery, Performance)" },
          score: { type: Type.NUMBER, description: "Score from 1 to 10" }
        },
        required: ["feature", "score"]
      }
    },
    lastUpdated: { type: Type.STRING }
  },
  required: ["productName", "category", "aiScore", "verdict", "pros", "cons", "priceRange", "listings", "featureRatings"]
};

export const analyzeProduct = async (query: string): Promise<ProductAnalysis> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    // --- Step 1: Research ---
    // We explicitly ask for a list of stores and prices.
    const searchPrompt = `
      Find current price of "${query}" in India.
      Check: Amazon.in, Flipkart, Myntra, Ajio, Croma, Reliance Digital, Tata CLiQ, Snapdeal, JioMart.
      Reply with a list: Store Name, Price (INR), Stock Status.
    `;

    const searchResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const researchText = searchResponse.text;
    
    // Extract grounding chunks to pass to Step 2
    const groundingChunks = searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const validSources = groundingChunks
      .map((chunk) => ({
        title: chunk.web?.title || "Unknown",
        uri: chunk.web?.uri || ""
      }))
      .filter(s => s.uri.startsWith('http'));

    const sourceLinks = validSources.map(s => s.uri);

    if (!researchText) {
        throw new Error("No data found. Please try a more specific product name.");
    }

    // --- Step 2: Synthesis with Intelligent Link Matching ---
    // We provide the detected links to the model and ask IT to match them.
    const synthesisPrompt = `
      Extract structured data from the text below.
      
      SEARCH TEXT:
      ${researchText}

      AVAILABLE SOURCE LINKS:
      ${JSON.stringify(validSources, null, 2)}
      
      CRITICAL INSTRUCTIONS FOR 'listings':
      1. Extract every store and price.
      2. For the 'link' field: 
         - Check the "AVAILABLE SOURCE LINKS" list.
         - If you find a URL where the domain matches the Store Name (e.g. Amazon -> amazon.in), use that EXACT URL.
         - If the only source is a review site (e.g. gadgets360, digit.in) that lists the price, DO NOT use it for the 'link' field. Leave 'link' as empty string "".
         - If no direct store link is found, leave 'link' as empty string "".
         - NEVER invent a URL.

      INSTRUCTIONS FOR 'featureRatings':
      - Identify 5 key features relevant to this product category (e.g. Battery, Camera, Comfort, Value).
      - Assign a score from 1 to 10 for each based on the general sentiment.
    `;

    const synthesisResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: synthesisPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.0,
      }
    });

    const jsonText = synthesisResponse.text;
    if (!jsonText) throw new Error("Analysis failed during formatting.");

    let data: ProductAnalysis;
    try {
      data = JSON.parse(jsonText) as ProductAnalysis;
    } catch (e) {
      throw new Error("Failed to parse results.");
    }

    // --- Step 3: Fallback Processing ---
    if (data.listings) {
      data.listings = data.listings.map(item => {
        // If the AI didn't find a direct link (or was told not to use a review link),
        // we generate a high-quality Google Search deep link.
        let finalLink = item.link;
        
        if (!finalLink || finalLink.trim() === "") {
           finalLink = `https://www.google.com/search?q=${encodeURIComponent('buy ' + data.productName + ' on ' + item.storeName)}`;
        }

        return {
          ...item,
          link: finalLink
        };
      }).filter(item => item.price > 0);
    }

    data.sourceLinks = sourceLinks;

    return data;

  } catch (error: any) {
    console.error("Gemini Analysis Error:", error);
    const msg = error.message?.toLowerCase() || "";
    if (msg.includes('403')) throw new Error("Invalid API Key.");
    if (msg.includes('429')) throw new Error("Server busy. Please try again.");
    if (error.message) throw error;
    throw new Error("Analysis failed. Please try again.");
  }
};