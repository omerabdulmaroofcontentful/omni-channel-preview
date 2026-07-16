import React, { useState } from 'react';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { BLOCKS } from '@contentful/rich-text-types';
import type { Block, Inline } from '@contentful/rich-text-types';
import type { FieldValues } from '../types';
import { HeroBlock } from './HeroBlock';

interface Props {
  fields: FieldValues;
}

type Tab = 'inbox' | 'open';

const SENT_DATE = 'Jul 14';
const FROM_NAME = 'Your Brand';
const FROM_EMAIL = 'noreply@example.com';
const AVATAR_LETTER = 'E';

export function EmailPreview({ fields }: Props) {
  const [tab, setTab] = useState<Tab>('inbox');

  const subject  = fields.subjectLine || fields.title || '(no subject)';
  const preheader = fields.description || '';

  const renderOptions = {
    renderNode: {
      [BLOCKS.EMBEDDED_ENTRY]: (node: Block | Inline) => {
        const id: string = node.data?.target?.sys?.id;
        const hero = id ? fields.heroEntries[id] : undefined;
        if (!hero) {
          return (
            <div style={missingEntry}>
              <span style={missingEntryDash}>—</span> Embedded entry
              {id ? ` (${id.slice(0, 8)}…)` : ''}
            </div>
          );
        }
        return <HeroBlock key={id} hero={hero} />;
      },
    },
  };

  return (
    <div style={wrapper}>
      {/* ── label row ── */}
      <div style={labelRow}>
        <span style={labelTitle}>Email Preview</span>
        {CHANNEL_BADGES.map(([ch, bg]) => (
          <span key={ch} style={{ ...badge, background: bg }}>{ch}</span>
        ))}
      </div>

      {/* ── Gmail shell ── */}
      <div style={gmailShell}>

        {/* window chrome */}
        <div style={windowChrome}>
          <span style={windowDot('#ff5f57')} />
          <span style={windowDot('#ffbd2e')} />
          <span style={windowDot('#28c840')} />
          <span style={windowUrl}>mail.google.com</span>
        </div>

        {/* Gmail top bar */}
        <div style={gmailTopBar}>
          <div style={gmailLogo}>
            <span style={gmailM}>M</span>
            <span style={gmailLogoText}>Gmail</span>
          </div>
          <div style={gmailSearch}>
            <span style={gmailSearchIcon}>🔍</span>
            <span style={gmailSearchText}>Search mail</span>
          </div>
          <div style={gmailAvatar}>{AVATAR_LETTER}</div>
        </div>

        {/* Tab bar */}
        <div style={tabBar}>
          <button
            style={{ ...tabBtn, ...(tab === 'inbox' ? tabBtnActive : tabBtnIdle) }}
            onClick={() => setTab('inbox')}
          >
            Inbox
          </button>
          <button
            style={{ ...tabBtn, ...(tab === 'open' ? tabBtnActive : tabBtnIdle) }}
            onClick={() => setTab('open')}
          >
            Open email
          </button>
        </div>

        {/* ── INBOX ROW VIEW ── */}
        {tab === 'inbox' && (
          <div style={inboxPane}>
            <div style={inboxSectionLabel}>Primary</div>

            {/* The campaign row — highlighted as unread */}
            <div style={inboxRow}>
              <div style={unreadDot} />
              <div style={rowAvatar}>{AVATAR_LETTER}</div>
              <div style={rowMain}>
                <div style={rowTop}>
                  <span style={rowSender}>{FROM_NAME}</span>
                  <span style={rowDate}>{SENT_DATE}</span>
                </div>
                <div style={rowSubject}>{subject}</div>
                <div style={rowSnippet}>
                  {preheader || fields.title || ''}
                </div>
              </div>
            </div>

            {/* filler ghost rows */}
            {GHOST_ROWS.map((g, i) => (
              <div key={i} style={ghostRow}>
                <div style={ghostAvatar} />
                <div style={ghostLines}>
                  <div style={{ ...ghostLine, width: g[0] }} />
                  <div style={{ ...ghostLine, width: g[1], opacity: 0.5 }} />
                </div>
                <div style={ghostDate} />
              </div>
            ))}
          </div>
        )}

        {/* ── OPEN EMAIL VIEW ── */}
        {tab === 'open' && (
          <div style={openPane}>
            {/* email-client header row */}
            <div style={openHeader}>
              <div style={openSubjectLine}>{subject}</div>
              <div style={openMeta}>
                <div style={openFromRow}>
                  <div style={openFromAvatar}>{AVATAR_LETTER}</div>
                  <div>
                    <div style={openFromName}>
                      {FROM_NAME}
                      <span style={openFromAddress}>&nbsp;&lt;{FROM_EMAIL}&gt;</span>
                    </div>
                    <div style={openToRow}>to me</div>
                  </div>
                </div>
                <div style={openDateRight}>{SENT_DATE}</div>
              </div>
            </div>

            {/* email body */}
            <div style={emailBody}>
              <div style={brandBand}>
                <span style={brandWordmark}>Brand</span>
              </div>

              {/* hero image */}
              {fields.imageUrl && (
                <img src={fields.imageUrl} alt="" style={heroBanner} />
              )}

              {/* content area */}
              <div style={contentArea}>
                <h1 style={emailH1}>{fields.title}</h1>

                {fields.body && (
                  <div style={richTextBlock}>
                    {documentToReactComponents(fields.body, renderOptions)}
                  </div>
                )}

                {fields.ctaLabel && (
                  <div style={ctaRow}>
                    <a href={fields.ctaUrl || '#'} style={ctaButton}>
                      {fields.ctaLabel}
                    </a>
                  </div>
                )}
              </div>

              {/* footer */}
              <div style={emailFooter}>
                <div style={footerDivider} />
                <div style={footerLinks}>
                  <span style={footerLink}>Unsubscribe</span>
                  <span style={footerSep}>·</span>
                  <span style={footerLink}>Privacy Policy</span>
                  <span style={footerSep}>·</span>
                  <span style={footerLink}>Contact Us</span>
                </div>
                <div style={footerAddress}>
                  Your Company · 123 Example St · City, Country
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── constants ─────────────────────────────────────────────────────────── */

const CHANNEL_BADGES: [string, string][] = [
  ['SMS', '#0063c6'], ['Push', '#7049c2'], ['Card', '#2e7d32'], ['Email', '#ea0016'],
];

const GHOST_ROWS: [string, string][] = [
  ['55%', '70%'], ['40%', '60%'], ['60%', '50%'], ['45%', '65%'],
];

/* ─── styles ─────────────────────────────────────────────────────────────── */

const wrapper: React.CSSProperties = {};

const labelRow: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 6,
  marginBottom: 12, flexWrap: 'wrap',
};
const labelTitle: React.CSSProperties = {
  fontSize: 12, fontWeight: 700, color: '#0d2137', marginRight: 4,
};
const badge: React.CSSProperties = {
  color: '#fff', fontSize: 10, fontWeight: 700,
  padding: '2px 8px', borderRadius: 10,
};

/* gmail shell */
const gmailShell: React.CSSProperties = {
  borderRadius: 10, overflow: 'hidden',
  boxShadow: '0 4px 28px rgba(0,0,0,0.14)',
  background: '#fff',
  fontFamily: 'Google Sans, Roboto, Arial, sans-serif',
};

const windowChrome: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 6,
  padding: '7px 12px', background: '#f1f3f4',
};
const windowDot = (bg: string): React.CSSProperties => ({
  width: 11, height: 11, borderRadius: '50%', background: bg, display: 'inline-block',
});
const windowUrl: React.CSSProperties = {
  fontSize: 11, color: '#888', marginLeft: 8,
  background: '#e8eaed', borderRadius: 20,
  padding: '2px 12px',
};

const gmailTopBar: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 12,
  padding: '8px 12px', background: '#fff',
  borderBottom: '1px solid #e8eaed',
};
const gmailLogo: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0,
};
const gmailM: React.CSSProperties = {
  fontSize: 22, fontWeight: 700, color: '#ea0016', lineHeight: 1,
};
const gmailLogoText: React.CSSProperties = {
  fontSize: 20, color: '#5f6368', fontWeight: 400,
};
const gmailSearch: React.CSSProperties = {
  flex: 1, display: 'flex', alignItems: 'center', gap: 8,
  background: '#eaf1fb', borderRadius: 24,
  padding: '6px 16px', maxWidth: 440,
};
const gmailSearchIcon: React.CSSProperties = { fontSize: 13, opacity: 0.6 };
const gmailSearchText: React.CSSProperties = {
  fontSize: 13, color: '#5f6368',
};
const gmailAvatar: React.CSSProperties = {
  width: 30, height: 30, borderRadius: '50%',
  background: '#ea0016', color: '#fff',
  fontSize: 13, fontWeight: 700,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  flexShrink: 0, marginLeft: 'auto',
};

/* tab bar */
const tabBar: React.CSSProperties = {
  display: 'flex', borderBottom: '1px solid #e8eaed',
  padding: '0 16px',
};
const tabBtn: React.CSSProperties = {
  padding: '10px 16px', fontSize: 13, fontWeight: 500,
  border: 'none', background: 'transparent', cursor: 'pointer',
  borderBottom: '3px solid transparent', marginBottom: -1,
  transition: 'color 0.15s, border-color 0.15s',
};
const tabBtnActive: React.CSSProperties = {
  color: '#1a73e8', borderBottomColor: '#1a73e8',
};
const tabBtnIdle: React.CSSProperties = {
  color: '#5f6368',
};

/* inbox pane */
const inboxPane: React.CSSProperties = { padding: '0 0 8px' };

const inboxSectionLabel: React.CSSProperties = {
  fontSize: 11, fontWeight: 600, color: '#5f6368',
  padding: '8px 16px 4px', letterSpacing: '0.03em',
};

const inboxRow: React.CSSProperties = {
  display: 'flex', alignItems: 'flex-start', gap: 10,
  padding: '10px 16px', cursor: 'pointer',
  background: '#f2f6ff',
  borderLeft: '3px solid #1a73e8',
};
const unreadDot: React.CSSProperties = {
  width: 8, height: 8, borderRadius: '50%',
  background: '#1a73e8', flexShrink: 0, marginTop: 6,
};
const rowAvatar: React.CSSProperties = {
  width: 34, height: 34, borderRadius: '50%',
  background: '#ea0016', color: '#fff',
  fontSize: 14, fontWeight: 700, flexShrink: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
const rowMain: React.CSSProperties = { flex: 1, minWidth: 0 };
const rowTop: React.CSSProperties = {
  display: 'flex', justifyContent: 'space-between', marginBottom: 2,
};
const rowSender: React.CSSProperties = {
  fontSize: 13, fontWeight: 700, color: '#202124',
};
const rowDate: React.CSSProperties = {
  fontSize: 12, color: '#5f6368', flexShrink: 0, marginLeft: 8,
};
const rowSubject: React.CSSProperties = {
  fontSize: 13, fontWeight: 600, color: '#202124',
  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
};
const rowSnippet: React.CSSProperties = {
  fontSize: 12, color: '#5f6368',
  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
};

/* ghost rows */
const ghostRow: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 10,
  padding: '10px 16px',
};
const ghostAvatar: React.CSSProperties = {
  width: 34, height: 34, borderRadius: '50%',
  background: '#e8eaed', flexShrink: 0,
};
const ghostLines: React.CSSProperties = { flex: 1, display: 'flex', flexDirection: 'column', gap: 6 };
const ghostLine: React.CSSProperties = {
  height: 10, background: '#e8eaed', borderRadius: 6,
};
const ghostDate: React.CSSProperties = {
  width: 28, height: 10, background: '#e8eaed', borderRadius: 6, flexShrink: 0,
};

/* open pane */
const openPane: React.CSSProperties = {};

const openHeader: React.CSSProperties = {
  padding: '16px 20px 12px',
  borderBottom: '1px solid #e8eaed',
};
const openSubjectLine: React.CSSProperties = {
  fontSize: 20, fontWeight: 700, color: '#202124',
  marginBottom: 12, lineHeight: 1.25,
};
const openMeta: React.CSSProperties = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
};
const openFromRow: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 10,
};
const openFromAvatar: React.CSSProperties = {
  width: 36, height: 36, borderRadius: '50%',
  background: '#ea0016', color: '#fff',
  fontSize: 14, fontWeight: 700, flexShrink: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
const openFromName: React.CSSProperties = {
  fontSize: 13, fontWeight: 600, color: '#202124',
};
const openFromAddress: React.CSSProperties = {
  fontSize: 12, color: '#5f6368', fontWeight: 400,
};
const openToRow: React.CSSProperties = {
  fontSize: 12, color: '#5f6368',
};
const openDateRight: React.CSSProperties = {
  fontSize: 12, color: '#5f6368', flexShrink: 0, marginLeft: 12,
};

/* email body */
const emailBody: React.CSSProperties = {
  background: '#f4f4f4',
  fontFamily: 'Arial, Helvetica, sans-serif',
};

const brandBand: React.CSSProperties = {
  background: '#ea0016', padding: '14px 24px', textAlign: 'center',
};
const brandWordmark: React.CSSProperties = {
  color: '#fff', fontWeight: 800, fontSize: 22, letterSpacing: '0.04em',
};

const heroBanner: React.CSSProperties = {
  width: '100%', maxHeight: 220, objectFit: 'cover', display: 'block',
};

const contentArea: React.CSSProperties = {
  background: '#fff', padding: '28px 32px 20px',
};

const emailH1: React.CSSProperties = {
  fontSize: 22, fontWeight: 700, color: '#0d2137',
  margin: '0 0 16px', lineHeight: 1.3,
};

const richTextBlock: React.CSSProperties = {
  fontSize: 15, color: '#333', lineHeight: 1.7,
};

const ctaRow: React.CSSProperties = {
  textAlign: 'center', margin: '28px 0 8px',
};
const ctaButton: React.CSSProperties = {
  display: 'inline-block', background: '#ea0016', color: '#fff',
  padding: '12px 32px', borderRadius: 6, fontSize: 14, fontWeight: 700,
  textDecoration: 'none', letterSpacing: '0.02em',
};

const emailFooter: React.CSSProperties = {
  background: '#f4f4f4', padding: '16px 24px 20px', textAlign: 'center',
};
const footerDivider: React.CSSProperties = {
  height: 1, background: '#e0e0e0', marginBottom: 12,
};
const footerLinks: React.CSSProperties = {
  display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 6,
};
const footerLink: React.CSSProperties = { fontSize: 11, color: '#999', cursor: 'pointer' };
const footerSep:  React.CSSProperties = { fontSize: 11, color: '#ccc' };
const footerAddress: React.CSSProperties = { fontSize: 11, color: '#bbb' };

/* missing hero */
const missingEntry: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 8,
  background: '#f5f5f5', border: '1px dashed #ccc',
  borderRadius: 6, padding: '10px 14px',
  fontSize: 12, color: '#999', margin: '8px 0',
};
const missingEntryDash: React.CSSProperties = { opacity: 0.4 };
