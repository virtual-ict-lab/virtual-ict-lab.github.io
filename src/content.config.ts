import { defineCollection, reference } from 'astro:content'
import { file, glob } from 'astro/loaders'
import { z } from 'astro/zod'

const blog = defineCollection({
  loader: glob({
    base: './blog',
    pattern: ['**/*.{md,mdx}', '!mothue/draft/**'],
    // The file path is the post's URL
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, ''),
  }),
  schema: z.object({
    date: z.coerce.date(),
    authors: z.array(reference('authors')).min(1),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
})

const authors = defineCollection({
  loader: file('./blog/authors.yml'),
  schema: z.object({
    name: z.string(),
    page: z.boolean().optional(),
    image_url: z.string().optional(),
    url: z.string().optional(),
  }),
})

export const collections = { blog, authors }
