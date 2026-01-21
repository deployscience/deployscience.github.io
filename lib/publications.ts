export type Publication = {
  slug: string;
  title: string;
  authors: string;
  year: string;
  publication: string;
  status: string;
  summary: string;
  description: string[];
  downloadUrl: string;
  keywords: string[];
};

export const publications: Publication[] = [
  {
    slug: "adhd-australia-ai-analysis",
    title:
      "Unmet Needs and Service Priorities for ADHD in Australia: AI-Assisted Analysis of Senate Inquiry Submissions",
    authors:
      "Blair Hudson, Sam Connell, Anie Kurumlian, Anjali Fernandes, Habib Bhurawala, Alison Poulton",
    year: "2026",
    status: "Published",
    publication: "Int. J. Environ. Res. Public Health",
    summary:
      "Applied research using AI to support rigorous analysis at scale. This work demonstrates how large language models can be used as research infrastructure to extract, validate, and quantify insight from complex qualitative data while preserving methodological rigour. Using 480 lived-experience submissions to an Australian Senate Inquiry as a case study, the paper shows how AI-assisted extraction, clustering, and human-in-the-loop validation can convert narrative evidence into frequency-weighted, policy-relevant findings. The approach illustrates how computation can help researchers systematically reason over large text corpora, surface priorities that would otherwise remain anecdotal, and integrate lived experience into formal analysis without displacing human judgement.",
    description: [],
    downloadUrl: "https://www.mdpi.com/1660-4601/23/1/123",
    keywords: [
      "adhd",
      "australia",
      "health policy",
      "large language models",
      "consumer research",
    ],
  },
];

export function getPublication(slug: string) {
  return publications.find((publication) => publication.slug === slug);
}
