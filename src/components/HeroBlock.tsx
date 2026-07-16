import React from 'react';
import type { HeroEntry } from '../types';

interface Props {
  hero: HeroEntry;
}

export function HeroBlock({ hero }: Props) {
  return (
    <div style={wrapper}>
      <div style={badge}>Hero Block</div>
      <div style={headline}>{hero.headline}</div>
      {hero.subheadline && <div style={subheadline}>{hero.subheadline}</div>}
      {hero.secondaryText && <div style={secondaryText}>{hero.secondaryText}</div>}
      {hero.ctaText && (
        <a href={hero.ctaUrl || '#'} style={ctaBtn}>
          {hero.ctaText}
        </a>
      )}
    </div>
  );
}

const wrapper: React.CSSProperties = {
  background: 'linear-gradient(135deg, #0d2137 0%, #1a3a5c 100%)',
  borderRadius: 10,
  padding: '20px 22px',
  margin: '16px 0',
  position: 'relative',
  overflow: 'hidden',
};

const badge: React.CSSProperties = {
  display: 'inline-block',
  background: '#ea0016',
  color: '#fff',
  fontSize: 9,
  fontWeight: 700,
  padding: '2px 7px',
  borderRadius: 8,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  marginBottom: 10,
};

const headline: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 800,
  color: '#fff',
  lineHeight: 1.2,
  marginBottom: 4,
};

const subheadline: React.CSSProperties = {
  fontSize: 13,
  color: 'rgba(255,255,255,0.75)',
  lineHeight: 1.4,
  marginBottom: 8,
};

const secondaryText: React.CSSProperties = {
  fontSize: 12,
  color: 'rgba(255,255,255,0.55)',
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
  fontWeight: 700,
  textDecoration: 'none',
  letterSpacing: '0.02em',
};
