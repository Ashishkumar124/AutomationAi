export interface FormattedAuthError {
  code: string;
  message: string;
}

export function extractFirebaseAuthCode(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error && typeof (error as { code?: unknown }).code === 'string') {
    return (error as { code: string }).code;
  }
  const msg = error instanceof Error ? error.message : String(error ?? '');
  const match = msg.match(/\((auth\/[a-z0-9-]+)\)/i);
  return match ? match[1].toLowerCase() : '';
}

export function formatFirebaseAuthError(error: unknown, hostname?: string): FormattedAuthError {
  const code = extractFirebaseAuthCode(error);
  const hostLabel = hostname ? ` (${hostname})` : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      return {
        code,
        message: `This app domain${hostLabel} is not yet listed under Firebase Authorized Domains. Open Firebase Console → Authentication → Settings → Authorized domains and add "${hostname || 'this domain'}", or use the primary Development URL.`,
      };
    case 'auth/operation-not-allowed':
      return {
        code,
        message:
          'Email/Password sign-in is not enabled yet on this Firebase project. Click "Continue with Google" above to sign in immediately, or enable Email/Password in Firebase Console → Authentication → Sign-in method.',
      };
    case 'auth/popup-blocked':
      return {
        code,
        message: 'Sign-in popup was blocked by your browser. Please allow popups for this site and click "Continue with Google" again.',
      };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return {
        code,
        message: 'Google sign-in popup was closed before finishing. Please try again.',
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        code,
        message: 'Incorrect email or password. Please check your details, reset your password, or sign in with Google.',
      };
    case 'auth/email-already-in-use':
      return {
        code,
        message: 'An account already exists with this email address. Please sign in instead or reset your password.',
      };
    case 'auth/weak-password':
      return {
        code,
        message: 'Please choose a stronger password with at least 8 characters.',
      };
    case 'auth/too-many-requests':
      return {
        code,
        message: 'Too many sign-in attempts. Please wait a few minutes and try again.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        message: 'Network error while reaching authentication servers. Please check your internet connection.',
      };
    default: {
      const raw = error instanceof Error ? error.message : String(error ?? '');
      return {
        code: code || 'auth/unknown',
        message: raw || 'Unable to complete authentication. Please try again.',
      };
    }
  }
}
