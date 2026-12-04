import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extractFirebaseAuthCode, formatFirebaseAuthError } from './authErrors';

describe('Firebase Auth error formatter', () => {
  it('extracts Firebase auth codes from error objects and Error messages', () => {
    assert.equal(extractFirebaseAuthCode({ code: 'auth/unauthorized-domain' }), 'auth/unauthorized-domain');
    assert.equal(
      extractFirebaseAuthCode(new Error('Firebase: Error (auth/operation-not-allowed).')),
      'auth/operation-not-allowed'
    );
  });

  it('formats unauthorized-domain with the active hostname and actionable instructions', () => {
    const formatted = formatFirebaseAuthError(
      new Error('Firebase: Error (auth/unauthorized-domain).'),
      'ais-pre-example.run.app'
    );
    assert.equal(formatted.code, 'auth/unauthorized-domain');
    assert.match(formatted.message, /ais-pre-example\.run\.app/);
    assert.match(formatted.message, /Authorized domains/i);
  });

  it('formats operation-not-allowed guiding users to Google login or Firebase Console setup', () => {
    const formatted = formatFirebaseAuthError({ code: 'auth/operation-not-allowed' });
    assert.equal(formatted.code, 'auth/operation-not-allowed');
    assert.match(formatted.message, /Continue with Google/i);
    assert.match(formatted.message, /Sign-in method/i);
  });
});
