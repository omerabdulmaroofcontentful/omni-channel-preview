import type { MigrationFunction } from 'contentful-migration';

const migration: MigrationFunction = (migration) => {
  const ct = migration.editContentType('communicationTemplate');
  const body = ct.editField('body');

  body.validations([
    {
      enabledMarks: ['bold', 'italic', 'underline', 'code'],
      message: 'Only bold, italic, underline, and code marks are allowed',
    },
    {
      enabledNodeTypes: [
        'heading-2',
        'heading-3',
        'unordered-list',
        'ordered-list',
        'blockquote',
        'hyperlink',
        'embedded-entry-block',
      ],
      message:
        'Only heading 2, heading 3, unordered list, ordered list, quote, link to URL, and embedded entry block nodes are allowed',
    },
    {
      nodes: {
        'entry-hyperlink': [{ linkContentType: ['hero'], message: null }],
        'embedded-entry-block': [{ linkContentType: ['hero'], message: null }],
      },
    },
  ]);
};

export default migration;
