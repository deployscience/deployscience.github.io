import type { CSSProperties } from "react";
import Scrim from "@/components/Scrim";
import { TypingText } from "@/components/ui/typing-text";
import { publications } from "@/lib/publications";

export default function PublicationsPage() {
  return (
    <section className="page-section content-block">
      <Scrim className="scrim--transparent">
        <TypingText
          as="h1"
          className="page-title"
          text="publications"
          interval={30}
        />
        <p className="page-body hero-paragraph">
          selected work where we deploy ai-native infrastructure to achieve
          research outcomes that were previously not possible.
        </p>
        <ul className="publications-list">
          {publications.map((publication, index) => (
            <li
              key={publication.slug}
              className="publications-item"
              style={
                {
                  "--card-delay": `${0.7 + index * 0.12}s`,
                } as CSSProperties
              }
            >
              <a
                href={publication.downloadUrl}
                className="publication-card"
                aria-label={`view ${publication.title}`}
                {...(publication.downloadUrl.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                <span className="publication-card__meta">
                  {publication.publication || publication.status} · {publication.year}
                </span>
                <h2 className="publication-card__title">{publication.title}</h2>
                <p className="publication-card__authors">{publication.authors}</p>
                <p className="publication-card__summary">{publication.summary}</p>
              </a>
            </li>
          ))}
        </ul>
      </Scrim>
    </section>
  );
}
