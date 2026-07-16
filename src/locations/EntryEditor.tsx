import React from 'react';
import { useSDK, useCMA } from '@contentful/react-apps-toolkit';
import type { EditorAppSDK } from '@contentful/app-sdk';
import { PreviewPanel } from '../components/PreviewPanel';
import { useEntryFields } from '../hooks/useEntryFields';
import { detectPreviewTier } from '../utils/previewTier';

const CHANNEL_COLORS: Record<string, string> = {
  SMS: '#0063c6',
  Push: '#7049c2',
  Card: '#2e7d32',
  Email: '#ea0016',
};

const TIER_CHANNELS: Record<string, string[]> = {
  empty:    [],
  sms_push: ['SMS', 'Push'],
  card:     ['SMS', 'Push', 'Card'],
  email:    ['SMS', 'Push', 'Card', 'Email'],
};

export function EntryEditor() {
  const sdk    = useSDK<EditorAppSDK>();
  const cma    = useCMA();
  const fields = useEntryFields();
  const tier   = detectPreviewTier(fields);
  const activeChannels = TIER_CHANNELS[tier] ?? [];

  return (
    <div style={outerWrapper}>
      {/* Header */}
      <div style={header}>
        <div style={headerLeft}>
          <div style={appBadge}>OCP</div>
          <div>
            <div style={headerTitle}>Communication Template</div>
            <div style={headerSub}>Live Preview</div>
          </div>
        </div>
        <div style={headerRight}>
          {activeChannels.length > 0 ? (
            <div style={headerChannels}>
              <span style={channelsLabel}>Channels:</span>
              {activeChannels.map((ch) => (
                <span key={ch} style={{ ...channelChip, background: CHANNEL_COLORS[ch] }}>
                  {ch}
                </span>
              ))}
            </div>
          ) : (
            <span style={noChannelHint}>Fill in Title to activate channels</span>
          )}
        </div>
      </div>

      {/* Full-width preview */}
      <div style={previewCol}>
        <PreviewPanel fields={fields} sdk={sdk} cma={cma} />
      </div>
    </div>
  );
}

const outerWrapper: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100vh',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  background: '#f5f7fa',
};

const header: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '14px 28px',
  background: '#fff',
  borderBottom: '2px solid #ea0016',
  flexShrink: 0,
  gap: 16,
  flexWrap: 'wrap',
};

const headerLeft: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 14,
};

const appBadge: React.CSSProperties = {
  background: '#ea0016',
  color: '#fff',
  fontWeight: 800,
  fontSize: 15,
  letterSpacing: '0.06em',
  padding: '5px 10px',
  borderRadius: 6,
  lineHeight: 1,
};

const headerTitle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 700,
  color: '#0d2137',
  lineHeight: 1.2,
};

const headerSub: React.CSSProperties = {
  fontSize: 11,
  color: '#8091a5',
  marginTop: 2,
};

const headerRight: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
};

const headerChannels: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  flexWrap: 'wrap',
};

const channelsLabel: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 600,
  color: '#8091a5',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginRight: 4,
};

const channelChip: React.CSSProperties = {
  color: '#fff',
  fontSize: 11,
  fontWeight: 700,
  padding: '3px 9px',
  borderRadius: 12,
  letterSpacing: '0.03em',
};

const noChannelHint: React.CSSProperties = {
  fontSize: 12,
  color: '#b0bec5',
  fontStyle: 'italic',
};

const previewCol: React.CSSProperties = {
  flex: 1,
  overflowY: 'auto',
  background: '#f5f7fa',
};
