import PageTransition from "@/components/ui/PageTransition";
import { VoiceGenerator } from "@/components/voice/VoiceGenerator";

export default function VoiceGeneration() {
  return (
    <PageTransition>
      <div className="container py-8">
        <VoiceGenerator />
      </div>
    </PageTransition>
  );
} 