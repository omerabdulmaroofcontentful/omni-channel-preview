import React from 'react';
import type { FieldValues } from '../types';

interface Props {
  fields: FieldValues;
}

const truncate = (text: string, max: number) =>
  text.length > max ? text.slice(0, max - 1) + '…' : text;


export function SmsPushPreview({ fields }: Props) {
  const smsText = truncate(fields.title, 160);
  const pushTitle = truncate(fields.title, 60);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* SMS */}
      <div>
        <div style={sectionHeader}>
          <span style={sectionTitle}>SMS Preview</span>
          <span style={{ ...badge, background: '#0063c6' }}>SMS</span>
        </div>
        <div style={charCount}>{smsText.length} / 160 characters</div>
        <div style={phoneShell}>
          <div style={phoneSpeaker} />
          <div style={phoneScreen}>
            <div style={screenStatusBar}>
              <span>9:41 AM</span>
              <span>···</span>
            </div>
            <div style={messageSender}>Your Brand</div>
            <div style={messageBubble}>{smsText}</div>
            <div style={messageTime}>now</div>
          </div>
        </div>
      </div>

      {/* Push */}
      <div>
        <div style={sectionHeader}>
          <span style={sectionTitle}>Push Notification</span>
          <span style={{ ...badge, background: '#7049c2' }}>Push</span>
        </div>
        <div style={phoneShell}>
          <div style={phoneSpeaker} />
          <div style={phoneScreen}>
            <div style={screenStatusBar}>
              <span>9:41 AM</span>
              <span>···</span>
            </div>
            <div style={lockScreen}>
              <div style={lockTime}>9:41</div>
              <div style={lockDate}>Monday, July 14</div>
              <div style={pushCard}>
                <div style={pushHeader}>
                  <span style={pushAppIcon}>⚡</span>
                  <span style={pushApp}>Your Brand</span>
                  <span style={pushNow}>now</span>
                </div>
                <div style={pushTitle_}>{pushTitle}</div>
                {fields.description && (
                  <div style={pushBody}>{truncate(fields.description, 100)}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const sectionHeader: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  marginBottom: 6,
};

const sectionTitle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  color: '#0d2137',
  letterSpacing: '0.02em',
};

const badge: React.CSSProperties = {
  color: '#fff',
  fontSize: 10,
  fontWeight: 700,
  padding: '2px 8px',
  borderRadius: 10,
};

const charCount: React.CSSProperties = {
  fontSize: 11,
  color: '#8091a5',
  marginBottom: 10,
};

const phoneShell: React.CSSProperties = {
  background: '#1c1c1e',
  borderRadius: 36,
  padding: '14px 10px',
  maxWidth: 280,
  boxShadow: '0 8px 32px rgba(0,0,0,0.28)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 8,
};

const phoneSpeaker: React.CSSProperties = {
  width: 48,
  height: 5,
  background: '#2c2c2e',
  borderRadius: 3,
};

const phoneScreen: React.CSSProperties = {
  background: '#000',
  borderRadius: 24,
  width: '100%',
  overflow: 'hidden',
  minHeight: 120,
};

const screenStatusBar: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  padding: '6px 14px 2px',
  fontSize: 10,
  color: 'rgba(255,255,255,0.6)',
};

const messageSender: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 600,
  color: 'rgba(255,255,255,0.5)',
  padding: '4px 14px 2px',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
};

const messageBubble: React.CSSProperties = {
  background: '#2c6bed',
  borderRadius: '18px 18px 4px 18px',
  padding: '10px 14px',
  color: '#fff',
  fontSize: 14,
  lineHeight: 1.5,
  margin: '4px 14px 4px auto',
  maxWidth: '80%',
  wordBreak: 'break-word',
};

const messageTime: React.CSSProperties = {
  fontSize: 10,
  color: 'rgba(255,255,255,0.3)',
  textAlign: 'right',
  padding: '0 14px 10px',
};

const lockScreen: React.CSSProperties = {
  background: 'linear-gradient(160deg,#1a237e 0%,#311b92 60%,#4a148c 100%)',
  padding: '10px 10px 14px',
  minHeight: 180,
};

const lockTime: React.CSSProperties = {
  fontSize: 34,
  fontWeight: 200,
  color: '#fff',
  textAlign: 'center',
  letterSpacing: '-1px',
};

const lockDate: React.CSSProperties = {
  fontSize: 11,
  color: 'rgba(255,255,255,0.7)',
  textAlign: 'center',
  marginBottom: 12,
};

const pushCard: React.CSSProperties = {
  background: 'rgba(255,255,255,0.18)',
  backdropFilter: 'blur(20px)',
  borderRadius: 14,
  padding: '10px 12px',
};

const pushHeader: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 5,
  marginBottom: 4,
};

const pushAppIcon: React.CSSProperties = {
  fontSize: 12,
};

const pushApp: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 600,
  color: 'rgba(255,255,255,0.65)',
  flex: 1,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
};

const pushNow: React.CSSProperties = {
  fontSize: 10,
  color: 'rgba(255,255,255,0.4)',
};

const pushTitle_: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: '#fff',
  marginBottom: 2,
  lineHeight: 1.3,
};

const pushBody: React.CSSProperties = {
  fontSize: 12,
  color: 'rgba(255,255,255,0.7)',
  lineHeight: 1.4,
};
