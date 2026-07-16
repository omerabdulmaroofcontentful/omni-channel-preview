import { useEffect, useState } from 'react';
import { useSDK, useCMA } from '@contentful/react-apps-toolkit';
import type { EditorAppSDK } from '@contentful/app-sdk';
import type { FieldValues, HeroEntry } from '../types';
import type { Document, Block, Inline } from '@contentful/rich-text-types';
import { BLOCKS } from '@contentful/rich-text-types';

const EMPTY: FieldValues = {
  title: '',
  subjectLine: '',
  description: '',
  imageUrl: '',
  body: null,
  ctaLabel: '',
  ctaUrl: '',
  heroEntries: {},
};

function extractEmbeddedEntryIds(doc: Document | null): string[] {
  if (!doc) return [];
  const ids: string[] = [];
  function walk(nodes: (Block | Inline)[]) {
    for (const node of nodes) {
      if (
        node.nodeType === BLOCKS.EMBEDDED_ENTRY &&
        node.data?.target?.sys?.id
      ) {
        ids.push(node.data.target.sys.id as string);
      }
      if ('content' in node && Array.isArray(node.content)) {
        walk(node.content as (Block | Inline)[]);
      }
    }
  }
  walk(doc.content as (Block | Inline)[]);
  return [...new Set(ids)];
}

export function useEntryFields(): FieldValues {
  const sdk = useSDK<EditorAppSDK>();
  const cma = useCMA();
  const [fields, setFields] = useState<FieldValues>(EMPTY);

  useEffect(() => {
    const entry = sdk.entry;

    async function resolveImageUrl(link: unknown): Promise<string> {
      if (!link || typeof link !== 'object') return '';
      const l = link as { sys?: { id?: string } };
      const assetId = l.sys?.id;
      if (!assetId) return '';
      try {
        const asset = await cma.asset.get({ assetId });
        const file = asset.fields?.file?.[sdk.locales.default];
        return file?.url ? `https:${file.url}` : '';
      } catch {
        return '';
      }
    }

    async function resolveHeroEntries(
      doc: Document | null
    ): Promise<Record<string, HeroEntry>> {
      const ids = extractEmbeddedEntryIds(doc);
      if (!ids.length) return {};
      const results: Record<string, HeroEntry> = {};
      await Promise.all(
        ids.map(async (id) => {
          try {
            const e = await cma.entry.get({ entryId: id });
            const f = e.fields;
            const loc = sdk.locales.default;
            results[id] = {
              id,
              headline: f.headline?.[loc] ?? f.headline ?? '',
              subheadline: f.subheadline?.[loc] ?? f.subheadline ?? '',
              ctaText: f.ctaText?.[loc] ?? f.ctaText ?? '',
              ctaUrl: f.ctaUrl?.[loc] ?? f.ctaUrl ?? '',
              secondaryText: f.secondaryText?.[loc] ?? f.secondaryText ?? '',
            };
          } catch {
            // entry inaccessible — skip
          }
        })
      );
      return results;
    }

    async function readAll() {
      const imageLink = entry.fields.image?.getValue();
      const imageUrl = await resolveImageUrl(imageLink);
      const body = (entry.fields.body?.getValue() as Document | undefined) ?? null;
      const heroEntries = await resolveHeroEntries(body);
      setFields({
        title: entry.fields.title?.getValue() ?? '',
        subjectLine: entry.fields.subjectLine?.getValue() ?? '',
        description: entry.fields.description?.getValue() ?? '',
        imageUrl,
        body,
        ctaLabel: entry.fields.ctaLabel?.getValue() ?? '',
        ctaUrl: entry.fields.ctaUrl?.getValue() ?? '',
        heroEntries,
      });
    }

    readAll();

    const unsubs: Array<() => void> = [];

    const textFields = ['title', 'subjectLine', 'description', 'ctaLabel', 'ctaUrl'] as const;
    textFields.forEach((id) => {
      if (!entry.fields[id]) return;
      unsubs.push(
        entry.fields[id].onValueChanged((val: string) => {
          setFields((prev) => ({ ...prev, [id]: val ?? '' }));
        })
      );
    });

    if (entry.fields.body) {
      unsubs.push(
        entry.fields.body.onValueChanged(async (val: Document) => {
          const body = val ?? null;
          const heroEntries = await resolveHeroEntries(body);
          setFields((prev) => ({ ...prev, body, heroEntries }));
        })
      );
    }

    if (entry.fields.image) {
      unsubs.push(
        entry.fields.image.onValueChanged(async (val: unknown) => {
          const url = await resolveImageUrl(val);
          setFields((prev) => ({ ...prev, imageUrl: url }));
        })
      );
    }

    return () => unsubs.forEach((u) => u());
  }, [sdk, cma]);

  return fields;
}
