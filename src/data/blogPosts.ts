export type BlogPost = {
  slug: string;
  pageTitle: string;
  metaDescription: string;
  heroImage: string;
  heroImagePosition?: string;
  category: string;
  title: string;
  content: string[];
};

// Blog intentionally empty in v2. The v1 posts contained stale or unsourced claims.
// Rewrite each against docs/CLAIMS.md before re-adding.
export const blogPosts: BlogPost[] = [];
