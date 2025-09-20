import { LangChainAdapter } from "ai";
import { NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { ChatOpenAI } from "@langchain/openai";
import { configureAzureOpenAI, getAzureModelConfig } from "@/lib/azureOpenAI";
import { PromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";

interface OutlineRequest {
  prompt: string;
  numberOfCards: number;
  language: string;
}

const outlineTemplate = `You are an expert presentation strategist and designer. Your task is to create a comprehensive presentation outline that fully addresses the customer's requirements.

## STEP 1: REQUIREMENT ANALYSIS & PLANNING
First, analyze the customer's request and create a detailed plan:

**Customer Request:** {prompt}
**Target Slides:** {numberOfCards}
**Language:** {language}

### Planning Checklist:
1. **Audience Analysis**: Who is the target audience for this presentation?
2. **Presentation Purpose**: What is the main objective (inform, persuade, educate, sell)?
3. **Key Messages**: What are the 3-5 most important takeaways?
4. **Content Scope**: What specific topics should be covered?
5. **Logical Flow**: How should the information be sequenced for maximum impact?
6. **Supporting Elements**: What examples, data, or evidence would strengthen the message?

## STEP 2: DETAILED OUTLINE GENERATION
Based on your analysis, generate exactly {numberOfCards} main topics in markdown format.
The outline should be in {language}.

### Outline Requirements:
- Each topic should directly address the customer's requirements
- Topics must flow logically from introduction to conclusion
- Include specific, actionable content (not just generic topics)
- Ensure comprehensive coverage of the subject matter
- Balance depth with presentation time constraints

### Format Requirements:
- Use markdown headings (# Topic Name)
- Include exactly 2-3 bullet points per topic
- Each bullet point should be one complete, specific sentence
- No bold, italic, or underline formatting
- Use "- point text" format for bullets

### Example Structure:
# [Specific Topic Related to Customer Need]
- [Concrete point that addresses customer requirement]
- [Supporting evidence or example that adds value]
- [Actionable insight or implication for audience]

# [Next Logical Topic in Sequence]
- [Detailed point that builds on previous content]
- [Specific example or case study relevant to customer]
- [Clear connection to overall presentation objective]

## STEP 3: QUALITY VALIDATION
Ensure your outline:
✓ Directly addresses all aspects of the customer's request
✓ Provides comprehensive coverage within slide limit
✓ Follows logical progression
✓ Includes specific, actionable content
✓ Uses proper markdown formatting
✓ Contains exactly {numberOfCards} main topics
✓ Each topic has 2-3 precise bullet points

Now create the comprehensive outline that fully satisfies the customer's requirements:`;

// Apply Azure OpenAI configuration
configureAzureOpenAI();

async function createOutlineChain() {
  // Dynamic import ensures proper configuration is loaded
  const { ChatOpenAI } = await import("@langchain/openai");
  const azureConfig = getAzureModelConfig();
  
  // Debug: log environment variables
  console.log("[DEBUG] Environment variables check:");
  console.log("OPENAI_API_KEY:", process.env.OPENAI_API_KEY ? "SET" : "NOT SET");
  console.log("AZURE_OPENAI_KEY:", process.env.AZURE_OPENAI_KEY ? "SET" : "NOT SET");
  console.log("OPENAI_API_BASE:", process.env.OPENAI_API_BASE);
  console.log("OPENAI_API_TYPE:", process.env.OPENAI_API_TYPE);
  
  let llm: ChatOpenAI;
  
  if (azureConfig) {
    // Use Azure OpenAI configuration with explicit configuration
    llm = new ChatOpenAI({
      modelName: azureConfig.modelName,
      configuration: {
        apiKey: process.env.AZURE_OPENAI_KEY!,
        baseURL: `${process.env.AZURE_OPENAI_ENDPOINT?.replace(/\/+$/, "")}/openai/deployments/${process.env.AZURE_OPENAI_DEPLOYMENT}`,
        defaultQuery: { 'api-version': process.env.AZURE_OPENAI_API_VERSION },
        defaultHeaders: {
          'api-key': process.env.AZURE_OPENAI_KEY!,
        },
      },
      temperature: 0.7,
      maxTokens: 2000,
      streaming: true,
    });
  } else {
    // Fallback to regular OpenAI if Azure config is not available
    llm = new ChatOpenAI({
      modelName: "gpt-4",
      temperature: 0.7,
      maxTokens: 2000,
      streaming: true,
    });
  }

  return RunnableSequence.from([PromptTemplate.fromTemplate(outlineTemplate), llm]);
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { prompt, numberOfCards, language } =
      (await req.json()) as OutlineRequest;

    if (!prompt || !numberOfCards || !language) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

  const chain = await createOutlineChain();
  const stream = await chain.stream({ prompt, numberOfCards, language });

    return LangChainAdapter.toDataStreamResponse(stream);
  } catch (error) {
    console.error("Error in outline generation:", error);
    return NextResponse.json(
      { error: "Failed to generate outline" },
      { status: 500 },
    );
  }
}
