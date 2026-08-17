import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: "GEMINI_API_KEY environment variable is not defined in the server environment secrets."
        },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    // Make a direct real request to Gemini with fallback logic (trying gemini-3.5-flash first as it is the active stable model in this workspace)
    const modelsToTry = ["gemini-3.5-flash", "gemini-3.6-flash", "gemini-3.7-flash", "gemini-3.5-flash-lite"];
    let response = null;
    let modelUsed = "";
    let lastError: any = null;

    for (const model of modelsToTry) {
      try {
        response = await ai.models.generateContent({
          model: model,
          contents: "Respond with exactly the phrase: 'Gemini connection is active and stable.'",
        });
        modelUsed = model;
        break; // Success!
      } catch (err: any) {
        lastError = err;
        console.log(`Connection test info: model ${model} was not accessible, checking next candidate.`);
      }
    }

    if (!response) {
      throw lastError || new Error("All connection test models failed.");
    }

    const text = response.text?.trim();

    return NextResponse.json({
      success: true,
      text,
      modelUsed,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error("Test connection error:", error);
    // Return real raw error details without synthetic fallback
    return NextResponse.json(
      {
        success: false,
        error: error.message || String(error),
        stack: error.stack
      },
      { status: 500 }
    );
  }
}
