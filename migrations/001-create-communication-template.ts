import type { MigrationFunction } from 'contentful-migration';

const migration: MigrationFunction = (migration) => {
  const ct = migration.createContentType('communicationTemplate', {
    name: 'Communication Template',
    description:
      'Used by the Omni-Channel Preview app to render SMS, push, card, and email previews.',
    displayField: 'title',
  });

  ct.createField('title', {
    name: 'Title',
    type: 'Symbol',
    required: true,
    validations: [{ size: { max: 255 } }],
  });

  ct.createField('description', {
    name: 'Description',
    type: 'Symbol',
    required: false,
    validations: [{ size: { max: 500 } }],
  });

  ct.createField('image', {
    name: 'Image',
    type: 'Link',
    linkType: 'Asset',
    required: false,
  });

  ct.createField('body', {
    name: 'Body',
    type: 'RichText',
    required: false,
    validations: [
      {
        enabledNodeTypes: [
          'heading-2',
          'heading-3',
          'unordered-list',
          'ordered-list',
          'blockquote',
          'hyperlink',
        ],
        message: 'Only headings, paragraphs, lists, blockquotes and links are allowed.',
      },
    ],
  });

  ct.createField('ctaLabel', {
    name: 'CTA Label',
    type: 'Symbol',
    required: false,
    validations: [{ size: { max: 80 } }],
  });

  ct.createField('ctaUrl', {
    name: 'CTA URL',
    type: 'Symbol',
    required: false,
    validations: [{ regexp: { pattern: '^https?://' }, message: 'Must be a full URL (https://…)' }],
  });

  ct.changeFieldControl('title', 'builtin', 'singleLine');
  ct.changeFieldControl('description', 'builtin', 'singleLine');
  ct.changeFieldControl('image', 'builtin', 'assetLinkEditor');
  ct.changeFieldControl('body', 'builtin', 'richTextEditor');
  ct.changeFieldControl('ctaLabel', 'builtin', 'singleLine');
  ct.changeFieldControl('ctaUrl', 'builtin', 'urlEditor');
};

export default migration;
