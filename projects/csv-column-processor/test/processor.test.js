import test from 'node:test';
import assert from 'node:assert/strict';
import { processCsv } from '../src/index.js';

test('rename/drop/keep/add pipeline', () => {
  const input = [
    'first,last,email,temp',
    'Ada,Lovelace,ada@example.com,1',
    'Linus,Torvalds,linus@example.com,2'
  ].join('\n');

  const output = processCsv(input, {
    rename: { email: 'contact' },
    drop: ['temp'],
    keep: ['first', 'last', 'contact'],
    add: [
      { name: 'full_name', op: 'concat', args: ['first', ' ', 'last'] },
      { name: 'first_caps', op: 'uppercase', args: ['first'] }
    ]
  });

  const expected = [
    'first,last,contact,full_name,first_caps',
    'Ada,Lovelace,ada@example.com,Ada Lovelace,ADA',
    'Linus,Torvalds,linus@example.com,Linus Torvalds,LINUS'
  ].join('\n');

  assert.equal(output, expected);
});
