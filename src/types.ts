import type { Document } from '@contentful/rich-text-types';

export type PreviewTier = 'empty' | 'sms_push' | 'card' | 'email';

export interface HeroEntry {
  id: string;
  headline: string;
  subheadline: string;
  ctaText: string;
  ctaUrl: string;
  secondaryText: string;
}

export interface FieldValues {
  title: string;
  subjectLine: string;
  description: string;
  imageUrl: string;
  body: Document | null;
  ctaLabel: string;
  ctaUrl: string;
  heroEntries: Record<string, HeroEntry>;
}
