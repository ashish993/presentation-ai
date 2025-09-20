import { Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePresentationState } from "@/states/presentation-state";
import { useState } from "react";
import { type InfiniteData, useQuery } from "@tanstack/react-query";
import { type fetchPresentations } from "@/app/_actions/presentation/fetchPresentations";

type Presentation = Awaited<ReturnType<typeof fetchPresentations>>;
const EXAMPLE_PROMPTS = [
  {
    id: "ai-future",
    icon: "⚡",
    title: "The Future of Artificial Intelligence in Corporate Strategy",
    slides: 12,
    lang: "en-US",
    style: "professional",
    color: { background: "rgba(168, 85, 247, 0.1)", color: "#A855F7" },
  },
  {
    id: "digital-transformation",
    icon: "🌍",
    title: "Digital Transformation in Modern Enterprises",
    slides: 15,
    lang: "en-US",
    style: "traditional",
    color: { background: "rgba(239, 68, 68, 0.1)", color: "#EF4444" },
  },
  {
    id: "agile-methodology",
    icon: "🎯",
    title: "Agile Project Management for IT Teams",
    slides: 10,
    lang: "en-US",
    style: "default",
    color: { background: "rgba(6, 182, 212, 0.1)", color: "#06B6D4" },
  },
  {
    id: "data-analytics",
    icon: "🤖",
    title: "Data Analytics and Business Intelligence Solutions",
    slides: 12,
    lang: "en-US",
    style: "professional",
    color: { background: "rgba(239, 68, 68, 0.1)", color: "#EF4444" },
  },
  {
    id: "remote-work",
    icon: "🌱",
    title: "Remote Work Technologies and Best Practices",
    slides: 15,
    lang: "en-US",
    style: "default",
    color: { background: "rgba(34, 197, 94, 0.1)", color: "#22C55E" },
  },
  {
    id: "cybersecurity",
    icon: "🔒",
    title: "Cybersecurity Frameworks for Enterprise Protection",
    slides: 10,
    lang: "en-US",
    style: "professional",
    color: { background: "rgba(59, 130, 246, 0.1)", color: "#3B82F6" },
  },
  {
    id: "cloud-computing",
    icon: "☁️",
    title: "Cloud Computing Strategies for Business Growth",
    slides: 12,
    lang: "en-US",
    style: "traditional",
    color: { background: "rgba(99, 102, 241, 0.1)", color: "#6366F1" },
  },
  {
    id: "research-methodology",
    icon: "🔬",
    title: "Research Methodology and Academic Best Practices",
    slides: 10,
    lang: "en-US",
    style: "professional",
    color: { background: "rgba(139, 92, 246, 0.1)", color: "#8B5CF6" },
  },
  {
    id: "teaching-strategies",
    icon: "🎓",
    title: "Innovative Teaching Strategies for Modern Education",
    slides: 15,
    lang: "en-US",
    style: "default",
    color: { background: "rgba(16, 185, 129, 0.1)", color: "#10B981" },
  },
  {
    id: "financial-tech",
    icon: "�",
    title: "Financial Technology Trends and Opportunities",
    slides: 12,
    lang: "en-US",
    style: "traditional",
    color: { background: "rgba(249, 115, 22, 0.1)", color: "#F97316" },
  },
  {
    id: "healthcare-it",
    icon: "🏥",
    title: "Healthcare IT Solutions and Digital Health",
    slides: 10,
    lang: "en-US",
    style: "professional",
    color: { background: "rgba(236, 72, 153, 0.1)", color: "#EC4899" },
  },
  {
    id: "supply-chain",
    icon: "📦",
    title: "Supply Chain Management and Logistics Technology",
    slides: 15,
    lang: "en-US",
    style: "default",
    color: { background: "rgba(234, 179, 8, 0.1)", color: "#EAB308" },
  },
  {
    id: "software-development",
    icon: "👩‍�",
    title: "Modern Software Development Practices and DevOps",
    slides: 12,
    lang: "en-US",
    style: "traditional",
    color: { background: "rgba(20, 184, 166, 0.1)", color: "#14B8A6" },
  },
  {
    id: "customer-experience",
    icon: "🎨",
    title: "Customer Experience Design and User Research",
    slides: 10,
    lang: "en-US",
    style: "professional",
    color: { background: "rgba(132, 204, 22, 0.1)", color: "#84CC16" },
  },
  {
    id: "blockchain-tech",
    icon: "⛓️",
    title: "Blockchain Technology and Business Applications",
    slides: 12,
    lang: "en-US",
    style: "traditional",
    color: { background: "rgba(217, 70, 239, 0.1)", color: "#D946EF" },
  },
  {
    id: "machine-learning-business",
    icon: "🧠",
    title: "Machine Learning Applications in Business Operations",
    slides: 15,
    lang: "en-US",
    style: "default",
    color: { background: "rgba(244, 63, 94, 0.1)", color: "#F43F5E" },
  },
];

export function PresentationExamples() {
  const [examples, setExamples] = useState(EXAMPLE_PROMPTS.slice(0, 6));
  const { setNumSlides, setLanguage, setPageStyle, setPresentationInput } =
    usePresentationState();
  // Use useQuery to subscribe to the same data as RecentPresentations
  const { data: presentationsData } = useQuery({
    queryKey: ["presentations-all"], // Match the key exactly
    // No queryFn needed as it will use the cache
    queryFn: () => {
      return { pages: [] as Presentation[] };
    },
    enabled: true,
  });

  console.log(presentationsData);
  if (
    (presentationsData as InfiniteData<Presentation>)?.pages[0]?.items?.length
  )
    return null;

  const handleExampleClick = (example: (typeof EXAMPLE_PROMPTS)[0]) => {
    setPresentationInput(example.title);
    setNumSlides(example.slides);
    setLanguage(example.lang);
    setPageStyle(example.style);
  };

  const handleShuffle = () => {
    const shuffled = [...EXAMPLE_PROMPTS]
      .sort(() => Math.random() - 0.5)
      .slice(0, 6);
    setExamples(shuffled);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
          Try these examples
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={handleShuffle}
          className="gap-2"
        >
          <Shuffle className="h-4 w-4" />
          Shuffle
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {examples.map((example) => (
          <button
            key={example.id}
            onClick={() => handleExampleClick(example)}
            className="group flex items-center gap-3 rounded-lg border bg-card p-4 text-left transition-all hover:border-primary hover:bg-accent hover:shadow-sm"
          >
            <div
              className="rounded-lg p-2"
              style={{
                background: example.color.background,
                color: example.color.color,
              }}
            >
              <span className="text-lg">{example.icon}</span>
            </div>
            <span className="line-clamp-2 flex-1 text-sm font-medium text-card-foreground group-hover:text-accent-foreground">
              {example.title}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
