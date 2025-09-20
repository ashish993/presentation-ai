"use server";

import { db } from "@/server/db";
import { auth } from "@/server/auth";

// Azure AI Foundry image generation models
export type ImageModelList =
  | "skip-image"
  | "FLUX-1.1-pro"
  | "FLUX-1-schnell"
  | "FLUX-1-dev"
  | "FLUX-1-pro";

export async function generateImageAction(
  prompt: string,
  model: ImageModelList = "FLUX-1.1-pro"
) {
  // Handle skip image case
  if (model === "skip-image") {
    return {
      success: false,
      error: "Image generation skipped by user",
      image: null
    };
  }

  // Get the current session
  const session = await auth();

  // Check if user is authenticated
  if (!session?.user?.id) {
    throw new Error("You must be logged in to generate images");
  }

  try {
    console.log(`Generating image with Azure AI Foundry model: ${model}`);

    // Azure AI Foundry configuration - uses same endpoint as Azure OpenAI
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT || "https://grokreasoningmodel-resource.cognitiveservices.azure.com/";
    const apiKey = process.env.AZURE_OPENAI_KEY;
    const apiVersion = process.env.OPENAI_API_VERSION || "2025-04-01-preview";
    const deploymentName = model; // Use the model name as deployment name

    if (!endpoint || !apiKey) {
      throw new Error("Azure OpenAI configuration is missing. Please set AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_KEY");
    }

    // Construct the Azure AI Foundry image generation URL
    const generationUrl = `${endpoint.replace(/\/+$/, "")}/openai/deployments/${deploymentName}/images/generations?api-version=${apiVersion}`;

    console.log(`Making request to: ${generationUrl}`);

    // Generate the image using Azure AI Foundry
    const response = await fetch(generationUrl, {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: prompt,
        n: 1,
        size: "1024x1024",
        response_format: "b64_json"
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Azure AI Foundry API error:", errorText);
      throw new Error(`Azure AI Foundry API error: ${response.status} - ${errorText}`);
    }

    const responseData = await response.json();
    
    if (!responseData.data || !responseData.data[0] || !responseData.data[0].b64_json) {
      throw new Error("Invalid response from Azure AI Foundry - no image data found");
    }

    const b64Image = responseData.data[0].b64_json;
    console.log(`Generated image from Azure AI Foundry successfully`);

    // Convert base64 to buffer
    const imageBuffer = Buffer.from(b64Image, 'base64');

    // Generate a filename based on the prompt
    const filename = `${prompt.substring(0, 20).replace(/[^a-z0-9]/gi, "_")}_${Date.now()}.png`;

    // For development, we'll use a data URL instead of uploading to UploadThing
    // This avoids the need for UPLOADTHING_TOKEN in development
    const dataUrl = `data:image/png;base64,${b64Image}`;
    console.log(`Generated image data URL (length: ${dataUrl.length} chars)`);

    // Store in database with the data URL
    const generatedImage = await db.generatedImage.create({
      data: {
        url: dataUrl, // Store the data URL directly for development
        prompt: prompt,
        userId: session.user.id,
      },
    });

    return {
      success: true,
      image: generatedImage,
    };
  } catch (error) {
    console.error("Error generating image:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to generate image",
    };
  }
}
