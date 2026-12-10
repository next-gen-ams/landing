import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { z } from "astro/zod";

const commonFields = {
  title: z.string(),
  description: z.string(),
  meta_title: z.string().optional(),
  date: z.coerce.date().optional(),
  image: z.string().optional(),
  draft: z.boolean().optional(),
};

// A labelled link, used for calls to action.
const link = z.object({ label: z.string(), link: z.string() });

// KMT Homepage
const homepageCollection = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "src/content/home" }),
  schema: z.object({
    ...commonFields,
    hero: z.object({
      tagline: z.string(),
      subtitle: z.string(),
      primary_cta: link,
      secondary_cta: link,
      entries: z.array(
        z.object({
          // Opens this product's tab. Leave out to use `link` instead.
          product: z.string().optional(),
          link: z.string().default("#products"),
          label: z.string(),
          question: z.string(),
        }),
      ),
    }),
    about: z.object({
      headline: z.string(),
      body: z.string(),
      detail: z.string(),
    }),
    products: z.object({
      headline: z.string(),
      intro: z.string(),
      items: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          tag: z.string(),
          title: z.string(),
          description: z.string(),
          features: z.array(z.string()),
          cta: link,
          credit: z.string(),
          // A video hosted elsewhere. The poster opens it in a new tab.
          video: z
            .object({
              link: z.string(),
              poster: z.string(),
              label: z.string(),
            })
            .optional(),
          clips: z
            .array(
              z.object({
                title: z.string(),
                caption: z.string(),
                video: z.string(),
                poster: z.string(),
              }),
            )
            .optional(),
        }),
      ),
    }),
    practice: z.object({
      headline: z.string(),
      intro: z.string(),
      title: z.string(),
      paragraphs: z.array(z.string()),
      note: z.string(),
      cta: link,
      card: z.object({
        title: z.string(),
        rows: z.array(
          z.object({
            name: z.string(),
            title: z.string(),
            detail: z.string(),
          }),
        ),
        footer: z.string(),
      }),
    }),
    philosophy: z.object({
      opening: z.string(),
      closer: z.string(),
    }),
    pillars: z.array(
      z.object({
        icon: z.string(),
        keyword: z.string(),
        description: z.string(),
      }),
    ),
    team: z.object({
      headline: z.string(),
      members: z.array(
        z.object({
          name: z.string(),
          epithet: z.string(),
          role: z.string(),
          summary: z.string(),
          bio: z.string(),
          image: z.string(),
          background: z.string(),
        }),
      ),
    }),
    services: z.object({
      headline: z.string(),
      intro: z.string(),
      items: z.array(
        z.object({
          title: z.string(),
          description: z.string(),
        }),
      ),
      cta: link,
    }),
    connect: z.object({
      line: z.string(),
      body: z.string(),
      email: z.string(),
    }),
    compliance: z.any().optional(),
    demand: z.any().optional(),
    demo: z.any().optional(),
    feature: z.any().optional(),
    news: z.any().optional(),
    offer: z.any().optional(),
  }),
});

// Export collections
export const collections = {
  homepage: homepageCollection,
};
