import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SmsPushPreview } from './SmsPushPreview';
import { EmailPreview } from './EmailPreview';
import { ApiTab } from './ApiTab';
import { detectPreviewTier, nextTierHint } from '../utils/previewTier';
import type { FieldValues, PreviewTier } from '../types';
import type { EditorAppSDK } from '@contentful/app-sdk';

interface Props {
  fields: FieldValues;
  sdk: EditorAppSDK;
  cma: ReturnType<typeof import('@contentful/react-apps-toolkit').useCMA>;
}

type MainTab  = 'preview' | 'api';
type ViewMode = 'sms_push' | 'email';
type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface ChannelTagIds {
  sms:   string | null;
  push:  string | null;
  email: string | null;
}

const TIERS: PreviewTier[] = ['sms_push', 'card', 'email'];

const TIER_META: Record<PreviewTier, { label: string; channels: string[]; colors: string[] }> = {
  empty:    { label: 'Empty',    channels: [],                          colors: [] },
  sms_push: { label: 'SMS/Push', channels: ['SMS', 'Push'],             colors: ['#0063c6', '#7049c2'] },
  card:     { label: 'Card',     channels: ['SMS', 'Push', 'Card'],     colors: ['#0063c6', '#7049c2', '#2e7d32'] },
  email:    { label: 'Email',    channels: ['SMS', 'Push', 'Card', 'Email'], colors: ['#0063c6', '#7049c2', '#2e7d32', '#ea0016'] },
};

const VIEW_BUTTONS: { id: ViewMode; label: string; icon: string; requiredTier: PreviewTier }[] = [
  { id: 'sms_push', label: 'SMS & Push', icon: '📱', requiredTier: 'sms_push' },
  { id: 'email',    label: 'Email',      icon: '✉',  requiredTier: 'email'    },
];

const TIER_ORDER: PreviewTier[] = ['empty', 'sms_push', 'card', 'email'];
function tierReached(current: PreviewTier, required: PreviewTier) {
  return TIER_ORDER.indexOf(current) >= TIER_ORDER.indexOf(required);
}

export function PreviewPanel({ fields, sdk, cma }: Props) {
  const tier = detectPreviewTier(fields);
  const hint = nextTierHint(tier);
  const { channels, colors } = TIER_META[tier];

  const [mainTab, setMainTab]           = useState<MainTab>('preview');
  const [activeView, setActiveView]     = useState<ViewMode>('sms_push');
  const [syncStatus, setSyncStatus]     = useState<SyncStatus>('idle');
  const [syncMsg, setSyncMsg]           = useState('');
  const [tagIds, setTagIds]             = useState<ChannelTagIds>({ sms: null, push: null, email: null });

  // keep a ref so the sync callback always sees the latest IDs without deps issues
  const tagIdsRef = useRef<ChannelTagIds>({ sms: null, push: null, email: null });
  // always reflects the current tier — updated every render (refs are safe to write during render)
  const currentTierRef = useRef<PreviewTier>(tier);
  currentTierRef.current = tier;
  // gates the tier-change effect; set to true once discovery completes
  const tagsReady = useRef(false);

  // ── Auto-sync tags whenever tier changes ───────────────────────────────────
  const syncTags = useCallback(async (currentTier: PreviewTier) => {
    const ids     = tagIdsRef.current;
    const spaceId = sdk.ids.space;
    const envId   = sdk.ids.environment;
    const entryId = sdk.ids.entry;

    // Build the desired channel tag IDs for this tier
    const desired: string[] = [];
    if (tierReached(currentTier, 'sms_push')) {
      if (ids.sms)  desired.push(ids.sms);
      if (ids.push) desired.push(ids.push);
    }
    if (tierReached(currentTier, 'email')) {
      if (ids.email) desired.push(ids.email);
    }

    setSyncStatus('syncing');
    setSyncMsg('');
    try {
      const entry = await cma.entry.get({ entryId, spaceId, environmentId: envId });
      const currentTags: Array<{ sys: { type: 'Link'; linkType: 'Tag'; id: string } }> =
        (entry.metadata?.tags ?? []) as Array<{ sys: { type: 'Link'; linkType: 'Tag'; id: string } }>;

      // All known channel tag IDs so we can remove stale ones
      const allChannelIds = new Set<string>(
        Object.values(ids).filter((v): v is string => v !== null)
      );

      // Preserve non-channel tags, merge in desired channel tags
      const preserved = currentTags.filter(t => !allChannelIds.has(t.sys.id));
      const newTags   = [
        ...preserved,
        ...desired.map(id => ({ sys: { type: 'Link' as const, linkType: 'Tag' as const, id } })),
      ];

      // Use entry.update (PUT) — cma.entry.patch sends the wrong Content-Type
      await cma.entry.update(
        { entryId, spaceId, environmentId: envId },
        {
          ...entry,
          metadata: { ...entry.metadata, tags: newTags },
        }
      );

      setSyncStatus('synced');
      setSyncMsg(
        desired.length
          ? `Tags applied: ${desired.join(', ')}`
          : 'Channel tags removed from entry'
      );
      setTimeout(() => setSyncStatus('idle'), 3500);
    } catch (err: unknown) {
      setSyncStatus('error');
      setSyncMsg(err instanceof Error ? err.message : 'Sync failed');
    }
  }, [sdk, cma]);

  // ── Discover channel tags once on mount, then immediately sync ────────────
  useEffect(() => {
    async function discover() {
      try {
        const spaceId = sdk.ids.space;
        const envId   = sdk.ids.environment;
        const resp    = await cma.tag.getMany({ spaceId, environmentId: envId, query: { limit: 200 } });
        const items   = (resp.items ?? []) as Array<{ sys: { id: string }; name: string }>;

        const find = (kw: string) =>
          items.find(t =>
            t.sys.id.toLowerCase().includes(kw) ||
            t.name.toLowerCase().includes(kw)
          )?.sys.id ?? null;

        const ids: ChannelTagIds = {
          sms:   find('sms'),
          push:  find('push'),
          email: find('email'),
        };
        tagIdsRef.current = ids;
        setTagIds(ids);
      } catch {
        // no tags discovered — sync still runs with nulls (effectively a no-op)
      }
      // Always sync after discovery using the tier that's current right now.
      // Handles: (a) entries already filled when the app opens, and (b) the race
      // where tier was computed before tag IDs were known.
      tagsReady.current = true;
      syncTags(currentTierRef.current);
    }
    discover();
  }, [sdk, cma, syncTags]);

  // ── Re-sync whenever the tier changes (after discovery has run) ────────────
  useEffect(() => {
    if (!tagsReady.current) return;
    syncTags(tier);
  }, [tier]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-advance view to email when tier first reaches it
  useEffect(() => {
    if (tier === 'email') setActiveView('email');
  }, [tier]);

  // Fall back view if content drops below required tier
  useEffect(() => {
    const required = VIEW_BUTTONS.find(b => b.id === activeView)!.requiredTier;
    if (!tierReached(tier, required)) setActiveView('sms_push');
  }, [tier, activeView]);

  return (
    <div style={container}>

      {/* ── Top-level tab bar ── */}
      <div style={mainTabBar}>
        {(['preview', 'api'] as MainTab[]).map((t) => (
          <button
            key={t}
            style={{ ...mainTabBtn, ...(mainTab === t ? mainTabBtnActive : mainTabBtnIdle) }}
            onClick={() => setMainTab(t)}
          >
            {t === 'preview' ? '▶ Preview' : '{ } API'}
          </button>
        ))}
      </div>

      {/* ── API tab ── */}
      {mainTab === 'api' && (
        <ApiTab
          spaceId={sdk.ids.space}
          envId={sdk.ids.environment}
          entryId={sdk.ids.entry}
          tagIds={tagIds}
          tier={tier}
        />
      )}

      {/* ── Preview tab ── */}
      {mainTab === 'preview' && <>

      {/* ── Header ── */}
      <div style={headerWrap}>
        <div style={headerTopRow}>
          <span style={headerTitle}>
            <span style={headerDot}>◉</span> Live Preview
          </span>
          {tier !== 'empty' && (
            <div style={tagRow}>
              {channels.map((ch, i) => (
                <span key={ch} style={{ ...tagChip, background: colors[i] }}>{ch}</span>
              ))}
            </div>
          )}
        </div>

        {/* ── View switcher ── */}
        {tier !== 'empty' && (
          <div style={switcherWrap}>
            {VIEW_BUTTONS.map((btn) => {
              const available = tierReached(tier, btn.requiredTier);
              const active    = activeView === btn.id;
              return (
                <button
                  key={btn.id}
                  disabled={!available}
                  onClick={() => available && setActiveView(btn.id)}
                  title={available ? btn.label : `Fill in more content to unlock ${btn.label}`}
                  style={{
                    ...switcherBtn,
                    ...(active             ? switcherBtnActive   : {}),
                    ...(!available         ? switcherBtnDisabled : {}),
                    ...(!active && available ? switcherBtnIdle   : {}),
                  }}
                >
                  <span style={switcherIcon}>{btn.icon}</span>
                  {btn.label}
                  {!available && <span style={lockIcon}>🔒</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* ── Content completeness stepper ── */}
        <div style={stepperRow}>
          {TIERS.map((t, i) => {
            const active = tier === t;
            const done   =
              (tier === 'card'  && t === 'sms_push') ||
              (tier === 'email' && (t === 'sms_push' || t === 'card'));
            return (
              <React.Fragment key={t}>
                <div style={stepWrapper}>
                  <div style={{
                    ...stepDot,
                    background: done ? '#2e7d32' : active ? '#ea0016' : '#d0d7de',
                    border: active ? '2px solid #c0000e' : '2px solid transparent',
                  }}>
                    {done ? '✓' : i + 1}
                  </div>
                  <div style={{
                    ...stepLabel,
                    color:      active ? '#ea0016' : done ? '#2e7d32' : '#8091a5',
                    fontWeight: active ? 700 : 400,
                  }}>
                    {TIER_META[t].label}
                  </div>
                </div>
                {i < TIERS.length - 1 && (
                  <div style={{ ...stepConnector, background: done ? '#2e7d32' : '#d0d7de' }} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* ── Hint bar ── */}
      {hint && (
        <div style={hintBar}>
          <span style={hintIcon}>→</span> {hint}
        </div>
      )}

      {/* ── Preview area ── */}
      <div style={previewArea}>
        {tier === 'empty' ? (
          <div style={emptyState}>
            <div style={emptyEmoji}>📝</div>
            <div style={emptyTitle}>No preview yet</div>
            <div style={emptyText}>
              Fill in the <strong>Title</strong> field to see the SMS &amp; Push preview.
            </div>
          </div>
        ) : (
          <>
            {activeView === 'sms_push' && <SmsPushPreview fields={fields} />}
            {activeView === 'email'    && <EmailPreview   fields={fields} />}
          </>
        )}
      </div>

      {/* ── Channel tag sync status ── */}
      <div style={syncCard}>
        <div style={syncCardTop}>
          <div style={syncCardLabel}>Channel Tags</div>
          <div style={syncIndicator}>
            {syncStatus === 'syncing' && <span style={syncDot('syncing')}>●</span>}
            {syncStatus === 'synced'  && <span style={syncDot('synced')}>●</span>}
            {syncStatus === 'error'   && <span style={syncDot('error')}>●</span>}
            {syncStatus === 'idle'    && <span style={syncDot('idle')}>●</span>}
            <span style={syncStatusText}>
              {syncStatus === 'syncing' && 'Syncing…'}
              {syncStatus === 'synced'  && 'Synced'}
              {syncStatus === 'error'   && 'Sync error'}
              {syncStatus === 'idle'    && 'Auto-sync active'}
            </span>
          </div>
        </div>

        {/* Discovered tag IDs */}
        <div style={discoveredTags}>
          {(['sms', 'push', 'email'] as const).map((key) => {
            const id = tagIds[key];
            const color = key === 'sms' ? '#0063c6' : key === 'push' ? '#7049c2' : '#ea0016';
            const isActive =
              (key === 'email' && tierReached(tier, 'email')) ||
              (key !== 'email' && tierReached(tier, 'sms_push'));
            return id ? (
              <span
                key={key}
                style={{
                  ...tagPill,
                  background: isActive ? color : '#e9ecef',
                  color:      isActive ? '#fff'  : '#8091a5',
                  opacity:    isActive ? 1 : 0.7,
                }}
              >
                {id}
              </span>
            ) : (
              <span key={key} style={tagPillMissing}>
                {key} — not found
              </span>
            );
          })}
        </div>

        {syncMsg && (
          <div style={{
            ...syncMsgText,
            color: syncStatus === 'error' ? '#c62828' : '#2e7d32',
          }}>
            {syncMsg}
          </div>
        )}

        <div style={syncDesc}>
          Tags are applied automatically as you fill in content.
        </div>
      </div>

      </>}
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────────────────────── */

const container: React.CSSProperties = {
  display: 'flex', flexDirection: 'column',
  height: '100%', overflowY: 'auto', boxSizing: 'border-box',
};

const mainTabBar: React.CSSProperties = {
  display: 'flex',
  background: '#fff',
  borderBottom: '2px solid #e0e6ef',
  padding: '0 22px',
  flexShrink: 0,
};

const mainTabBtn: React.CSSProperties = {
  padding: '11px 18px',
  fontSize: 12, fontWeight: 700,
  border: 'none', background: 'transparent', cursor: 'pointer',
  borderBottom: '2px solid transparent', marginBottom: -2,
  transition: 'color 0.15s, border-color 0.15s',
  letterSpacing: '0.04em',
};

const mainTabBtnActive: React.CSSProperties = {
  color: '#0d2137', borderBottomColor: '#0d2137',
};

const mainTabBtnIdle: React.CSSProperties = {
  color: '#8091a5',
};

const headerWrap: React.CSSProperties = {
  padding: '18px 22px 14px', background: '#fff',
  borderBottom: '1px solid #e9ecef',
  display: 'flex', flexDirection: 'column', gap: 14,
};

const headerTopRow: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  flexWrap: 'wrap', gap: 8,
};

const headerTitle: React.CSSProperties = {
  fontSize: 11, fontWeight: 700, color: '#0d2137',
  textTransform: 'uppercase', letterSpacing: '0.08em',
  display: 'flex', alignItems: 'center', gap: 6,
};

const headerDot: React.CSSProperties = { color: '#ea0016', fontSize: 12 };

const tagRow: React.CSSProperties = { display: 'flex', gap: 5, flexWrap: 'wrap' };

const tagChip: React.CSSProperties = {
  color: '#fff', fontSize: 10, fontWeight: 700,
  padding: '2px 8px', borderRadius: 10, letterSpacing: '0.04em',
};

/* switcher */
const switcherWrap: React.CSSProperties = {
  display: 'flex', gap: 6, background: '#f0f2f5', borderRadius: 10, padding: 4,
};

const switcherBtn: React.CSSProperties = {
  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
  gap: 6, padding: '8px 14px', borderRadius: 7, fontSize: 13, fontWeight: 600,
  border: 'none', cursor: 'pointer',
  transition: 'background 0.15s, color 0.15s, box-shadow 0.15s',
};

const switcherBtnActive:   React.CSSProperties = { background: '#fff',         color: '#0d2137', boxShadow: '0 1px 4px rgba(0,0,0,0.12)' };
const switcherBtnIdle:     React.CSSProperties = { background: 'transparent',  color: '#5a6a7a' };
const switcherBtnDisabled: React.CSSProperties = { background: 'transparent',  color: '#b0bec5', cursor: 'not-allowed' };
const switcherIcon:        React.CSSProperties = { fontSize: 14 };
const lockIcon:            React.CSSProperties = { fontSize: 10, marginLeft: 2 };

/* stepper */
const stepperRow:  React.CSSProperties = { display: 'flex', alignItems: 'center' };
const stepWrapper: React.CSSProperties = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 };

const stepDot: React.CSSProperties = {
  width: 24, height: 24, borderRadius: '50%',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: 10, fontWeight: 700, color: '#fff',
  transition: 'background 0.2s', flexShrink: 0, boxSizing: 'border-box',
};

const stepLabel: React.CSSProperties = {
  fontSize: 9, whiteSpace: 'nowrap', transition: 'color 0.2s',
  letterSpacing: '0.03em', textTransform: 'uppercase',
};

const stepConnector: React.CSSProperties = {
  flex: 1, height: 2, marginBottom: 18, minWidth: 16, transition: 'background 0.2s',
};

/* hint */
const hintBar: React.CSSProperties = {
  background: '#fffbec', borderBottom: '1px solid #ffe08a',
  padding: '9px 22px', fontSize: 12, color: '#7a5200',
  display: 'flex', alignItems: 'center', gap: 8,
};
const hintIcon: React.CSSProperties = { color: '#f59f00', fontSize: 14, flexShrink: 0 };

/* preview body */
const previewArea: React.CSSProperties = { flex: 1, padding: '22px' };

const emptyState: React.CSSProperties = { textAlign: 'center', padding: '60px 32px', color: '#8091a5' };
const emptyEmoji: React.CSSProperties = { fontSize: 36, marginBottom: 12 };
const emptyTitle: React.CSSProperties = { fontSize: 16, fontWeight: 700, color: '#0d2137', marginBottom: 6 };
const emptyText:  React.CSSProperties = { fontSize: 13, lineHeight: 1.6 };

/* sync card */
const syncCard: React.CSSProperties = {
  margin: '0 22px 26px',
  padding: '14px 16px',
  background: '#fff',
  borderRadius: 10,
  border: '1px solid #e0e6ef',
  boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};

const syncCardTop: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
};

const syncCardLabel: React.CSSProperties = {
  fontSize: 12, fontWeight: 700, color: '#0d2137',
};

const syncIndicator: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 5,
};

const syncDot = (status: SyncStatus): React.CSSProperties => ({
  fontSize: 10,
  color: status === 'syncing' ? '#f59f00'
       : status === 'synced'  ? '#2e7d32'
       : status === 'error'   ? '#c62828'
       : '#b0bec5',
  animation: status === 'syncing' ? 'pulse 1s infinite' : undefined,
});

const syncStatusText: React.CSSProperties = {
  fontSize: 11, color: '#5a6a7a', fontWeight: 500,
};

const discoveredTags: React.CSSProperties = {
  display: 'flex', flexWrap: 'wrap', gap: 6,
};

const tagPill: React.CSSProperties = {
  fontSize: 11, fontWeight: 600,
  padding: '3px 10px', borderRadius: 12,
  transition: 'background 0.3s, color 0.3s',
};

const tagPillMissing: React.CSSProperties = {
  fontSize: 11, color: '#b0bec5', fontStyle: 'italic',
  padding: '3px 0',
};

const syncMsgText: React.CSSProperties = {
  fontSize: 11, lineHeight: 1.4,
};

const syncDesc: React.CSSProperties = {
  fontSize: 11, color: '#8091a5',
};
