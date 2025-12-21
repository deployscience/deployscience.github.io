import Scrim from "@/components/Scrim";
import { TypingText } from "@/components/ui/typing-text";

export default function ResearchPage() {
  return (
    <section className="page-section content-block">
      <Scrim>
        <TypingText
          as="h1"
          className="page-title"
          text="research"
          interval={30}
        />
        <TypingText
          as="p"
          className="page-body"
          text="research details coming soon."
          delay={400}
        />
      </Scrim>
    </section>
  );
}
