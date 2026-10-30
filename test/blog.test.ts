import { describe, it, expect } from 'vitest';
import { calculateReadingTime, formatPostDate, slugifyHeading } from '../src/lib/blog';

describe('blog utilities', () => {
  it('calculates reading time accurately for standard prose', () => {
    const text = new Array(400).fill('word').join(' ');
    const result = calculateReadingTime(text);
    expect(result.words).toBe(400);
    expect(result.minutes).toBe(2);
    expect(result.text).toBe('2 min read');
  });

  it('handles short posts with minimum 1 min read', () => {
    const text = 'Short note with just a few words.';
    const result = calculateReadingTime(text);
    expect(result.minutes).toBe(1);
    expect(result.text).toBe('1 min read');
  });

  it('formats dates consistently for human reading and ISO comparison', () => {
    const date = new Date('2026-11-01T12:00:00Z');
    const formatted = formatPostDate(date);
    expect(formatted).toMatch(/Nov(ember)?\s+1,\s+2026/i);
  });

  it('slugifies heading text into URL-safe anchor IDs', () => {
    expect(slugifyHeading('High-Throughput MQTT Broker & Benchmarks')).toBe('high-throughput-mqtt-broker-benchmarks');
    expect(slugifyHeading('What is CTQ? (Critical-to-Quality)')).toBe('what-is-ctq-critical-to-quality');
  });
});
