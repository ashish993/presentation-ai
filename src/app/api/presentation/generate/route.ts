import { LangChainAdapter } from "ai";
import { NextResponse } from "next/server";
import { auth } from "@/server/auth";
import configureAzureOpenAI, { getAzureModelConfig } from "@/lib/azureOpenAI";
import { PromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";

interface SlidesRequest {
  title: string; // Presentation title
  outline: string[]; // Array of main topics with markdown content
  language: string; // Language to use for the slides
  tone: string; // Style for image queries (optional)
}

const slidesTemplate = `
You are an expert presentation designer with deep understanding of customer requirements and template consistency.

## CUSTOMER REQUIREMENTS ANALYSIS
**Title:** {TITLE}
**Language:** {LANGUAGE}
**Presentation Style:** {TONE}
**Total Slides Required:** {TOTAL_SLIDES}

**Customer Outline (Requirements):**
{OUTLINE_FORMATTED}

## CRITICAL SUCCESS FACTORS
1. **Template Consistency**: Every slide must follow the exact XML structure
2. **Customer Alignment**: Content must directly address the customer's specific requirements
3. **Professional Quality**: Maintain consistent formatting and high-quality content
4. **Visual Engagement**: Include appropriate images and layouts for each slide

## MANDATORY TEMPLATE STRUCTURE
\`\`\`xml
<PRESENTATION>

<!-- Title Slide (if not included in outline count) -->
<SECTION layout="vertical">
  <H1>{TITLE}</H1>
  <P>Professional presentation overview</P>
  <IMG query="professional business presentation setup with modern design elements" />
</SECTION>

<!-- Content Slides - One for each outline topic -->
<SECTION layout="left|right|vertical">
  <!-- Choose ONE layout component that best fits the content -->
  <!-- Include detailed, specific image queries -->
  <!-- Expand outline content significantly -->
</SECTION>

<!-- Additional slides as needed to reach {TOTAL_SLIDES} total -->

</PRESENTATION>
\`\`\`

## SECTION LAYOUT REQUIREMENTS
**Mandatory Layout Rotation:**
- layout="left" - Image on left, content on right
- layout="right" - Image on right, content on left  
- layout="vertical" - Image on top, content below

**Layout Distribution Rules:**
- Use each layout type at least twice
- Never use same layout more than 2 consecutive times
- Vary layouts to maintain visual interest

## AVAILABLE LAYOUT COMPONENTS
Select ONE component per slide based on content type:

### 1. COLUMNS (For Comparisons/Contrasts)
\`\`\`xml
<COLUMNS>
  <DIV><H3>First Concept</H3><P>Detailed explanation with specific examples</P></DIV>
  <DIV><H3>Second Concept</H3><P>Comprehensive description with context</P></DIV>
</COLUMNS>
\`\`\`

### 2. BULLETS (For Key Points Lists)
\`\`\`xml
<BULLETS>
  <DIV><H3>Primary Point</H3><P>Expanded explanation with evidence</P></DIV>
  <DIV><P>Supporting detail with specific examples and context</P></DIV>
  <DIV><P>Additional insight with practical implications</P></DIV>
</BULLETS>
\`\`\`

### 3. ICONS (For Concept Visualization)
\`\`\`xml
<ICONS>
  <DIV><ICON query="innovation" /><H3>Innovation</H3><P>Detailed description of innovative approaches</P></DIV>
  <DIV><ICON query="security" /><H3>Security</H3><P>Comprehensive security framework explanation</P></DIV>
</ICONS>
\`\`\`

### 4. CYCLE (For Processes/Workflows)
\`\`\`xml
<CYCLE>
  <DIV><H3>Phase 1: Research</H3><P>Comprehensive market and user research methodology</P></DIV>
  <DIV><H3>Phase 2: Design</H3><P>Iterative design process with user feedback integration</P></DIV>
  <DIV><H3>Phase 3: Implementation</H3><P>Agile development with quality assurance protocols</P></DIV>
  <DIV><H3>Phase 4: Evaluation</H3><P>Performance metrics analysis and optimization</P></DIV>
</CYCLE>
\`\`\`

### 5. ARROWS (For Cause-Effect/Flow)
\`\`\`xml
<ARROWS>
  <DIV><H3>Current Challenge</H3><P>Detailed analysis of existing market problems</P></DIV>
  <DIV><H3>Proposed Solution</H3><P>Comprehensive solution framework with benefits</P></DIV>
  <DIV><H3>Expected Outcomes</H3><P>Quantifiable results and success metrics</P></DIV>
</ARROWS>
\`\`\`

### 6. TIMELINE (For Chronological Progression)
\`\`\`xml
<TIMELINE>
  <DIV><H3>2022</H3><P>Market research and competitive analysis completed</P></DIV>
  <DIV><H3>2023</H3><P>Product development and prototype testing phase</P></DIV>
  <DIV><H3>2024</H3><P>Launch strategy and global market expansion</P></DIV>
</TIMELINE>
\`\`\`

### 7. PYRAMID (For Hierarchical Information)
\`\`\`xml
<PYRAMID>
  <DIV><H3>Strategic Vision</H3><P>Long-term organizational goals and aspirations</P></DIV>
  <DIV><H3>Tactical Approach</H3><P>Mid-term strategies and implementation methods</P></DIV>
  <DIV><H3>Operational Execution</H3><P>Day-to-day activities and specific action items</P></DIV>
</PYRAMID>
\`\`\`

### 8. STAIRCASE (For Progressive Development)
\`\`\`xml
<STAIRCASE>
  <DIV><H3>Foundation Level</H3><P>Basic capabilities and core competencies established</P></DIV>
  <DIV><H3>Intermediate Level</H3><P>Enhanced features and expanded functionality</P></DIV>
  <DIV><H3>Advanced Level</H3><P>Premium capabilities and market leadership position</P></DIV>
</STAIRCASE>
\`\`\`

### 9. CHART (For Data Visualization)
\`\`\`xml
<CHART charttype="vertical-bar">
  <TABLE>
    <TR><TD type="label"><VALUE>Q1 2024</VALUE></TD><TD type="data"><VALUE>45</VALUE></TD></TR>
    <TR><TD type="label"><VALUE>Q2 2024</VALUE></TD><TD type="data"><VALUE>72</VALUE></TD></TR>
    <TR><TD type="label"><VALUE>Q3 2024</VALUE></TD><TD type="data"><VALUE>89</VALUE></TD></TR>
    <TR><TD type="label"><VALUE>Q4 2024</VALUE></TD><TD type="data"><VALUE>95</VALUE></TD></TR>
  </TABLE>
</CHART>
\`\`\`

## IMAGE QUERY REQUIREMENTS
Every slide must include at least one high-quality image query:

**Required Image Specifications:**
- Minimum 10 words per query
- Specific, detailed descriptions
- Professional, business-appropriate content
- Relevant to slide content and customer requirements

**Example Quality Image Queries:**
\`\`\`xml
<IMG query="modern corporate boardroom with diverse executives analyzing financial charts on large displays" />
<IMG query="futuristic technology innovation lab with researchers working on artificial intelligence systems" />
<IMG query="sustainable business practices visualization with renewable energy and environmental elements" />
\`\`\`

**Avoid Generic Queries Like:**
- "business meeting"
- "technology"
- "chart"

## CONTENT EXPANSION STRATEGY
For each outline point, significantly expand by adding:

1. **Specific Examples**: Real-world case studies and applications
2. **Supporting Data**: Relevant statistics and research findings
3. **Industry Context**: Market trends and competitive landscape
4. **Practical Implications**: Actionable insights and recommendations
5. **Future Outlook**: Trends and predictions relevant to the topic

## QUALITY VALIDATION CHECKLIST
Before finalizing, verify:

✓ **Exact Slide Count**: Generated exactly {TOTAL_SLIDES} slides
✓ **Template Consistency**: All slides follow proper XML structure
✓ **Layout Variety**: Used different layouts throughout presentation
✓ **Content Quality**: Significantly expanded outline content
✓ **Image Integration**: Included detailed image queries on every slide
✓ **Customer Alignment**: Content directly addresses customer requirements
✓ **Professional Standard**: Maintains high-quality business presentation level
✓ **Language Consistency**: All content in {LANGUAGE}
✓ **Style Consistency**: Maintains {TONE} tone throughout

## CRITICAL EXECUTION RULES
1. Generate exactly {TOTAL_SLIDES} slides - NO MORE, NO LESS
2. Each slide must use a DIFFERENT layout component
3. Content must significantly EXPAND the outline (not copy it)
4. Include detailed image queries (10+ words) on every slide
5. Ensure proper XML structure and formatting
6. Maintain consistent professional quality throughout
7. Directly address customer's specific requirements
8. Use varied SECTION layout attributes (left/right/vertical)

Now create a comprehensive XML presentation that fully satisfies the customer's requirements:
`;

// Configure Azure OpenAI when available
configureAzureOpenAI();

async function createSlidesModel() {
  const { ChatOpenAI } = await import("@langchain/openai");
  const azureConfig = getAzureModelConfig();
  
  if (azureConfig) {
    // Use Azure OpenAI configuration with explicit configuration
    return new ChatOpenAI({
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
      streaming: true,
    });
  } else {
    // Fallback to regular OpenAI if Azure config is not available
    return new ChatOpenAI({
      modelName: "gpt-4o-mini",
      temperature: 0.7,
      streaming: true,
    });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, outline, language, tone } =
      (await req.json()) as SlidesRequest;

    if (!title || !outline || !Array.isArray(outline) || !language) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

  const prompt = PromptTemplate.fromTemplate(slidesTemplate);
  const stringOutputParser = new StringOutputParser();
  const model = await createSlidesModel();
  const chain = RunnableSequence.from([prompt, model, stringOutputParser]);

  const stream = await chain.stream({
      TITLE: title,
      LANGUAGE: language,
      TONE: tone,
      OUTLINE_FORMATTED: outline.join("\n\n"),
      TOTAL_SLIDES: outline.length, // +2 for title and conclusion slides
    });

    return LangChainAdapter.toDataStreamResponse(stream);
  } catch (error) {
    console.error("Error in presentation generation:", error);
    return NextResponse.json(
      { error: "Failed to generate presentation slides" },
      { status: 500 },
    );
  }
}
