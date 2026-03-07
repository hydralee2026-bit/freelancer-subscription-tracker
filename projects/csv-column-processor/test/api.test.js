import test from 'node:test';
import assert from 'node:assert/strict';
import { processPayload } from '../src/api/server.js';

test('processPayload applies ops to CSV input', () => {
  const inputCsv = [
    'first,last,email,temp',
    'Ada,Lovelace,ada@example.com,1'
  ].join('\n');

  const output = processPayload({
    csv: inputCsv,
    ops: {
      rename: { email: 'contact' },
      drop: ['temp'],
      add: [{ name: 'full_name', op: 'concat', args: ['first', ' ', 'last'] }]
    }
  });

  const expected = [
    'first,last,contact,full_name',
    'Ada,Lovelace,ada@example.com,Ada Lovelace'
  ].join('\n');

  assert.equal(output, expected);
});
