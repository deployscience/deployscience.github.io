import Scrim from "@/components/Scrim";
import { TypingText } from "@/components/ui/typing-text";

export default function ContactPage() {
  return (
    <section className="page-section content-block">
      <Scrim>
        <TypingText
          as="h1"
          className="page-title"
          text="contact"
          interval={30}
        />
        <TypingText
          as="p"
          className="page-body"
          text="contact info coming soon."
          delay={400}
        />
      </Scrim>
    </section>
  );
}
