import type { FieldValues, PreviewTier } from '../types';

export function detectPreviewTier(fields: FieldValues): PreviewTier {
  if (!fields.title.trim()) return 'empty';
  if (fields.title.trim() && fields.description.trim() && fields.imageUrl) {
    if (fields.body) return 'email';
    return 'card';
  }
  return 'sms_push';
}

export function nextTierHint(tier: PreviewTier): string | null {
  switch (tier) {
    case 'empty':
      return 'Add a Title to see the SMS & push notification preview.';
    case 'sms_push':
      return 'Add a Description and Image to unlock the Card preview.';
    case 'card':
      return 'Add Body content to unlock the Email preview.';
    case 'email':
      return null;
  }
}
