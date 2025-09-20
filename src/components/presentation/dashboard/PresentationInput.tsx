import { Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePresentationState } from "@/states/presentation-state";

export function PresentationInput() {
  const { presentationInput, setPresentationInput, setShowTemplates } =
    usePresentationState();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          📝 Describe Your Presentation Requirements (Be Specific for Best Results)
        </label>
        <Button
          variant="outline"
          onClick={() => setShowTemplates(true)}
          className="gap-2"
        >
          <Zap className="h-4 w-4" />
          Templates
        </Button>
      </div>
      <div className="relative">
        <textarea
          value={presentationInput}
          onChange={(e) => setPresentationInput(e.target.value)}
          placeholder="📋 Describe your presentation requirements in detail:

• What is your main topic and objective?
• Who is your target audience?
• What key points must be covered?
• Any specific examples or data to include?
• Preferred presentation style (formal, casual, technical)?

The more detailed your requirements, the better our AI can create a tailored presentation that meets your exact needs."
          className="h-40 w-full rounded-xl border border-gray-200 bg-white p-4 text-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary dark:border-gray-700 dark:bg-black dark:text-white"
        />
        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          💡 <strong>Pro Tip:</strong> Include specific details like your audience (executives, students, clients), 
          desired outcome (inform, persuade, train), and any must-have content. This helps our AI create 
          a perfectly tailored presentation structure and content.
        </div>
      </div>
    </div>
  );
}
