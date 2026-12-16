export type Guide = {
  slug: string;
  title: string;
  description: string;
  updatedOn: string;
  intro: string;
  sections: readonly {
    title: string;
    paragraphs: readonly string[];
    example?: { title: string; paragraphs: readonly string[] };
  }[];
  search?: { query: string; label: string };
};
