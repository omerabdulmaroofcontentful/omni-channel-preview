import React from 'react';
import type { FieldValues } from '../types';

interface Props {
  fields: FieldValues;
}

export function CardPreview({ fields }: Props) {
  return (
    <div>
      <div style={sectionHeader}>
        <span style={sectionTitle}>In-App Card</span>
        <span style={{ ...badge, background: '#0063c6' }}>SMS</span>
        <span style={{ ...badge, background: '#7049c2' }}>Push</span>
        <span style={{ ...badge, background: '#2e7d32' }}>Card</span>
      </div>

      <div style={deviceFrame}>
        <div style={deviceBar}>
          <span style={deviceDot('#ff5f57')} />
          <span style={deviceDot('#ffbd2e')} />
          <span style={deviceDot('#28c840')} />
          <span style={deviceTitle}>App — Notifications</span>
        </div>
        <div style={appScreen}>
          <div style={appNavBar}>
            <span style={appNavTitle}>Notifications</span>
          </div>
          <div style={card}>
            {fields.imageUrl ? (
              <img src={fields.imageUrl} alt="" style={heroImg} />
            ) : (
              <div style={heroPlaceholder}>
                <span style={heroPlaceholderIcon}>🖼</span>
                <span style={heroPlaceholderText}>Hero image</span>
              </div>
            )}
            <div style={body}>
              <div style={titleStyle}>{fields.title}</div>
              {fields.description && (
                <div style={descStyle}>{fields.description}</div>
              )}
              {fields.ctaLabel && (
                <a href={fields.ctaUrl || '#'} style={ctaBtn}>
                  {fields.ctaLabel}
                </a>
              )}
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
  gap: 6,
  marginBottom: 12,
};

const sectionTitle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  color: '#0d2137',
  marginRight: 4,
};

const badge: React.CSSProperties = {
  color: '#fff',
  fontSize: 10,
  fontWeight: 700,
  padding: '2px 8px',
  borderRadius: 10,
};

const deviceFrame: React.CSSProperties = {
  borderRadius: 12,
  overflow: 'hidden',
  boxShadow: '0 4px 24px rgba(0,0,0,0.14)',
  background: '#f0f0f0',
  maxWidth: 380,
};

const deviceBar: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  padding: '8px 12px',
  background: '#e0e0e0',
};

const deviceDot = (color: string): React.CSSProperties => ({
  width: 11,
  height: 11,
  borderRadius: '50%',
  background: color,
  display: 'inline-block',
  flexShrink: 0,
});

const deviceTitle: React.CSSProperties = {
  fontSize: 11,
  color: '#777',
  marginLeft: 6,
};

const appScreen: React.CSSProperties = {
  background: '#f8f9fa',
};

const appNavBar: React.CSSProperties = {
  background: '#fff',
  padding: '12px 16px',
  borderBottom: '1px solid #eee',
};

const appNavTitle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 700,
  color: '#0d2137',
};

const card: React.CSSProperties = {
  margin: '12px',
  borderRadius: 12,
  overflow: 'hidden',
  boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
  background: '#fff',
};

const heroImg: React.CSSProperties = {
  width: '100%',
  height: 160,
  objectFit: 'cover',
  display: 'block',
};

const heroPlaceholder: React.CSSProperties = {
  width: '100%',
  height: 160,
  background: '#e9ecef',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
};

const heroPlaceholderIcon: React.CSSProperties = {
  fontSize: 28,
  opacity: 0.4,
};

const heroPlaceholderText: React.CSSProperties = {
  fontSize: 11,
  color: '#aaa',
};

const body: React.CSSProperties = {
  padding: '16px 18px 20px',
};

const titleStyle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 700,
  color: '#0d2137',
  marginBottom: 6,
  lineHeight: 1.3,
};

const descStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#4a5568',
  lineHeight: 1.5,
  marginBottom: 14,
};

const ctaBtn: React.CSSProperties = {
  display: 'inline-block',
  background: '#ea0016',
  color: '#fff',
  padding: '9px 20px',
  borderRadius: 6,
  fontSize: 13,
  fontWeight: 600,
  textDecoration: 'none',
};
