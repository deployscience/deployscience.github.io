import { TypingText } from "@/components/ui/typing-text";

const homeCopy =
  "an independent provider of research services focused on accelerating discovery through computation. together we build systems that help researchers reason, verify, and move faster without sacrificing rigour.";

export default function HomePage() {
  return (
    <section className="page-section hero">
      <div className="hero-plain">
        <TypingText
          as="p"
          className="hero-line"
          text="research,"
          showCaret={false}
          interval={32}
          delay={0}
        />
        <TypingText
          as="p"
          className="hero-line"
          text="accelerated"
          delay={300}
          interval={32}
          showCaret
        />
        <div className="hero-copy">
          <p className="page-body hero-paragraph">{homeCopy}</p>
        </div>
      </div>
    </section>
  );
}
