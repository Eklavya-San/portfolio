import type { CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export interface ReadingTimeResult {
  minutes: number;
  text: string;
  words: number;
}

export function calculateReadingTime(content: string): ReadingTimeResult {
  // Strip code blocks and markdown formatting to count real words
  const cleanContent = content
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`.*?`/g, '')
    .replace(/\[.*?\]\(.*?\)/g, '')
    .replace(/[#*>\-_~]/g, '');

  const words = cleanContent.trim().split(/\s+/).filter(Boolean).length;
  // Technical articles are read at approx 200 WPM
  const minutes = Math.max(1, Math.ceil(words / 200));

  return {
    minutes,
    text: `${minutes} min read`,
    words,
  };
}

export function formatPostDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}
