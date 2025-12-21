import Scrim from "@/components/Scrim";
import { TypingText } from "@/components/ui/typing-text";

const placeholderSlugs = ["sample-paper"];

type Params = {
  slug: string;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  return placeholderSlugs.map((slug) => ({ slug }));
}

const formatSlug = (slug: string) => slug.replace(/-/g, " ");

export default function PublicationDetail({ params }: { params: Params }) {
  const label = formatSlug(params.slug || "untitled");
  return (
    <section className="page-section content-block">
      <Scrim>
        <TypingText
          as="h1"
          className="page-title"
          text="publication"
          interval={30}
        />
        <div className="paper">
          <TypingText
            as="h2"
            className="paper-heading"
            text={label}
            delay={350}
          />
          <TypingText
            as="p"
            className="paper-meta"
            text="authors tbd · year tbd"
            delay={600}
          />
          <TypingText
            as="p"
            className="page-body"
            text="abstract coming soon."
            delay={850}
          />
          <ul className="paper-links">
            <li>
              <TypingText as="span" text="pdf" delay={1100} />
            </li>
            <li>
              <TypingText as="span" text="arxiv" delay={1250} />
            </li>
            <li>
              <TypingText as="span" text="code" delay={1400} />
            </li>
          </ul>
        </div>
      </Scrim>
    </section>
  );
}
