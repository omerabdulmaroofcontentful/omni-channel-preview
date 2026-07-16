import React, { useState } from 'react';
import type { PreviewTier } from '../types';

interface ChannelTagIds {
  sms:   string | null;
  push:  string | null;
  email: string | null;
}

interface Props {
  spaceId: string;
  envId:   string;
  entryId: string;
  tagIds:  ChannelTagIds;
  tier:    PreviewTier;
}

type ApiView = 'rest' | 'graphql';

const TIER_ORDER: PreviewTier[] = ['empty', 'sms_push', 'card', 'email'];
function tierReached(current: PreviewTier, required: PreviewTier) {
  return TIER_ORDER.indexOf(current) >= TIER_ORDER.indexOf(required);
}

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  }
  return (
    <div style={codeWrap}>
      <button style={{ ...copyBtn, ...(copied ? copyBtnDone : {}) }} onClick={copy}>
        {copied ? '✓ Copied' : 'Copy'}
      </button>
      <pre style={codePre}><code>{code}</code></pre>
    </div>
  );
}

function Example({ title, desc, code }: { title: string; desc: string; code: string }) {
  return (
    <div style={exampleBlock}>
      <div style={exampleTitle}>{title}</div>
      <div style={exampleDesc}>{desc}</div>
      <CodeBlock code={code} />
    </div>
  );
}

export function ApiTab({ spaceId, envId, entryId, tagIds, tier }: Props) {
  const [view, setView] = useState<ApiView>('rest');

  const cdaBase = `https://cdn.contentful.com/spaces/${spaceId}/environments/${envId}`;
  const gqlBase = `https://graphql.contentful.com/content/v1/spaces/${spaceId}/environments/${envId}`;

  const activeTags: string[] = [];
  if (tierReached(tier, 'sms_push')) {
    if (tagIds.sms)  activeTags.push(tagIds.sms);
    if (tagIds.push) activeTags.push(tagIds.push);
  }
  if (tierReached(tier, 'email') && tagIds.email) {
    activeTags.push(tagIds.email);
  }

  const tagList      = activeTags.length ? activeTags.join(',')                        : '<tag-id>';
  const tagListGql   = activeTags.length ? activeTags.map(t => `"${t}"`).join(', ')   : '"<tag-id>"';

  /* ── REST snippets ─────────────────────────────────────────────────────── */

  const restFetchEntry = `curl "${cdaBase}/entries/${entryId}?access_token=YOUR_DELIVERY_TOKEN"`;

  const restFetchByTag = `curl "${cdaBase}/entries?access_token=YOUR_DELIVERY_TOKEN\\
  &content_type=communicationTemplate\\
  &metadata.tags.sys.id[in]=${tagList}"`;

  const restSdk = `import { createClient } from 'contentful';

const client = createClient({
  space: '${spaceId}',
  environment: '${envId}',
  accessToken: 'YOUR_DELIVERY_TOKEN',
});

// Fetch this specific entry by ID
const entry = await client.getEntry('${entryId}');
console.log(entry.fields);

// Fetch all entries tagged for the active channel(s)
const { items } = await client.getEntries({
  content_type: 'communicationTemplate',
  'metadata.tags.sys.id[in]': '${tagList}',
});
console.log(items.length, 'entries found');`;

  /* ── GraphQL snippets ──────────────────────────────────────────────────── */

  const gqlFetchEntry = `# POST ${gqlBase}
# Authorization: Bearer YOUR_DELIVERY_TOKEN

query GetTemplate {
  communicationTemplate(id: "${entryId}") {
    sys { id publishedAt }
    title
    description
    ctaLabel
    ctaUrl
    body { json }
  }
}`;

  const gqlByAllTags = `# POST ${gqlBase}
# Authorization: Bearer YOUR_DELIVERY_TOKEN
# id_contains_all — entry must carry EVERY listed tag

query GetByChannelTags {
  communicationTemplateCollection(
    where: {
      contentfulMetadata: {
        tags: { id_contains_all: [${tagListGql}] }
      }
    }
  ) {
    total
    items {
      sys { id publishedAt }
      title
      description
      ctaLabel
      ctaUrl
    }
  }
}`;

  const gqlByAnyTag = `# POST ${gqlBase}
# Authorization: Bearer YOUR_DELIVERY_TOKEN
# id_contains_some — entry must carry AT LEAST ONE listed tag

query GetByAnyChannelTag {
  communicationTemplateCollection(
    where: {
      contentfulMetadata: {
        tags: { id_contains_some: [${tagListGql}] }
      }
    }
    order: sys_publishedAt_DESC
    limit: 20
  ) {
    total
    items {
      sys { id publishedAt }
      title
      description
    }
  }
}`;

  const gqlFetch = `# Fetch using the JS GraphQL client
const QUERY = \`
  query GetTemplate($id: String!) {
    communicationTemplate(id: $id) {
      sys { id }
      title
      description
      ctaLabel
      ctaUrl
    }
  }
\`;

const res = await fetch('${gqlBase}', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_DELIVERY_TOKEN',
  },
  body: JSON.stringify({
    query: QUERY,
    variables: { id: '${entryId}' },
  }),
});
const { data } = await res.json();
console.log(data.communicationTemplate);`;

  return (
    <div style={container}>

      {/* Sub-tabs: REST / GraphQL */}
      <div style={subTabBar}>
        {(['rest', 'graphql'] as ApiView[]).map((v) => (
          <button
            key={v}
            style={{ ...subTab, ...(view === v ? subTabActive : subTabIdle) }}
            onClick={() => setView(v)}
          >
            {v === 'rest' ? '⚡ REST / CDA' : '◈ GraphQL'}
          </button>
        ))}
      </div>

      {/* Active tags banner */}
      {activeTags.length > 0 ? (
        <div style={tagBanner}>
          <span style={tagBannerLabel}>Active tags on this entry:</span>
          {activeTags.map(t => (
            <span key={t} style={tagPill}>{t}</span>
          ))}
        </div>
      ) : (
        <div style={tagBannerEmpty}>
          ↑ Fill in entry content to populate examples with real tag IDs.
        </div>
      )}

      {/* Code examples */}
      <div style={examples}>
        {view === 'rest' && (
          <>
            <Example
              title="Fetch this entry by ID"
              desc={`Retrieve entry ${entryId} directly from the Content Delivery API.`}
              code={restFetchEntry}
            />
            <Example
              title="Fetch entries by channel tag"
              desc="Return all communicationTemplate entries tagged for the active channel(s) using the metadata.tags filter."
              code={restFetchByTag}
            />
            <Example
              title="JavaScript — Contentful SDK"
              desc="Using the contentful npm package. Covers both the single-entry and tag-filtered patterns."
              code={restSdk}
            />
          </>
        )}

        {view === 'graphql' && (
          <>
            <Example
              title="Fetch this entry by ID"
              desc={`Query communicationTemplate directly by entry ID ${entryId}.`}
              code={gqlFetchEntry}
            />
            <Example
              title="Fetch entries — all tags must match"
              desc="id_contains_all: the entry must carry every tag in the list. Use this to target a specific channel combination."
              code={gqlByAllTags}
            />
            <Example
              title="Fetch entries — any tag matches"
              desc="id_contains_some: the entry must carry at least one tag. Use this to pull content across multiple channels at once."
              code={gqlByAnyTag}
            />
            <Example
              title="JavaScript — fetch wrapper"
              desc="Plain fetch call with the GraphQL query as a variable. No extra library needed."
              code={gqlFetch}
            />
          </>
        )}
      </div>

      <div style={footer}>
        Replace <code style={inlineCode}>YOUR_DELIVERY_TOKEN</code> with a Content Delivery API token from{' '}
        <strong>Settings → API keys</strong> in Contentful.
        {' '}Space: <code style={inlineCode}>{spaceId}</code>
        {' '}· Environment: <code style={inlineCode}>{envId}</code>
      </div>
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────────────────────── */

const container: React.CSSProperties = {
  display: 'flex', flexDirection: 'column', gap: 0,
  flex: 1, overflowY: 'auto',
};

const subTabBar: React.CSSProperties = {
  display: 'flex', gap: 0,
  borderBottom: '1px solid #e0e6ef',
  background: '#fff',
  padding: '0 22px',
  flexShrink: 0,
};

const subTab: React.CSSProperties = {
  padding: '10px 16px',
  fontSize: 12, fontWeight: 600,
  border: 'none', background: 'transparent', cursor: 'pointer',
  borderBottom: '2px solid transparent', marginBottom: -1,
  transition: 'color 0.15s, border-color 0.15s',
  letterSpacing: '0.02em',
};

const subTabActive: React.CSSProperties = {
  color: '#0063c6', borderBottomColor: '#0063c6',
};

const subTabIdle: React.CSSProperties = {
  color: '#5a6a7a',
};

const tagBanner: React.CSSProperties = {
  display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6,
  background: '#f0f6ff', borderBottom: '1px solid #c8dcf8',
  padding: '8px 22px', flexShrink: 0,
};

const tagBannerLabel: React.CSSProperties = {
  fontSize: 11, fontWeight: 600, color: '#1a4d8f', marginRight: 4,
};

const tagPill: React.CSSProperties = {
  background: '#0063c6', color: '#fff',
  fontSize: 10, fontWeight: 700,
  padding: '2px 8px', borderRadius: 10, letterSpacing: '0.04em',
};

const tagBannerEmpty: React.CSSProperties = {
  background: '#fffbec', borderBottom: '1px solid #ffe08a',
  padding: '8px 22px', fontSize: 11, color: '#7a5200', flexShrink: 0,
};

const examples: React.CSSProperties = {
  display: 'flex', flexDirection: 'column', gap: 0,
  flex: 1, overflowY: 'auto', padding: '18px 22px',
};

const exampleBlock: React.CSSProperties = {
  marginBottom: 24,
};

const exampleTitle: React.CSSProperties = {
  fontSize: 12, fontWeight: 700, color: '#0d2137', marginBottom: 3,
};

const exampleDesc: React.CSSProperties = {
  fontSize: 11, color: '#5a6a7a', marginBottom: 8, lineHeight: 1.5,
};

const codeWrap: React.CSSProperties = {
  position: 'relative',
  background: '#0d1117',
  borderRadius: 8,
  overflow: 'hidden',
};

const codePre: React.CSSProperties = {
  margin: 0,
  padding: '14px 16px',
  fontFamily: '"SF Mono", "Fira Code", "Fira Mono", "Roboto Mono", Menlo, monospace',
  fontSize: 11,
  lineHeight: 1.65,
  color: '#c9d1d9',
  overflowX: 'auto',
  whiteSpace: 'pre',
};

const copyBtn: React.CSSProperties = {
  position: 'absolute', top: 8, right: 8,
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.15)',
  color: 'rgba(255,255,255,0.65)',
  borderRadius: 5, padding: '3px 9px',
  fontSize: 10, fontWeight: 600, cursor: 'pointer',
  transition: 'background 0.15s, color 0.15s',
  letterSpacing: '0.03em',
};

const copyBtnDone: React.CSSProperties = {
  background: 'rgba(46,125,50,0.35)',
  border: '1px solid rgba(46,125,50,0.5)',
  color: '#69f0ae',
};

const footer: React.CSSProperties = {
  padding: '12px 22px 22px',
  fontSize: 11, color: '#8091a5', lineHeight: 1.6,
  borderTop: '1px solid #e9ecef',
  flexShrink: 0,
};

const inlineCode: React.CSSProperties = {
  background: '#f0f2f5',
  border: '1px solid #d8dde6',
  borderRadius: 3, padding: '1px 5px',
  fontFamily: '"SF Mono", "Fira Code", monospace',
  fontSize: 10, color: '#0d2137',
};
