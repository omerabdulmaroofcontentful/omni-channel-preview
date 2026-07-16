'use strict';
module.exports = function (migration) {
  const ct = migration.editContentType('communicationTemplate');

  ct.createField('subjectLine', {
    name: 'Email Subject Line',
    type: 'Symbol',
    required: false,
    validations: [{ size: { max: 200 } }],
  });

  ct.changeFieldControl('subjectLine', 'builtin', 'singleLine', {
    helpText: 'The subject line editors see in their inbox. Keep it under 60 characters for best deliverability.',
  });

  ct.moveField('subjectLine').afterField('description');
};
