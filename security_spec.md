# Security Specification — AutomateAI Firestore Rules

## 1. Data Invariants
1. A user profile at `/users/{userId}` can only be read or modified by that authenticated, email-verified user (`request.auth.uid == userId`) or a verified platform admin.
2. Every organization-owned record under `/organizations/{orgId}/...` belongs strictly to `{orgId}`, carries `orgId`, `orgOwnerId`, and `memberUids` (bounded `<= 25`), and requires the caller to be a verified member of `{orgId}`.
3. Self-assigned privilege escalation is impossible: on `/organizations/{orgId}`, users cannot mutate `suspended` or `planId` without verified ownership/payment or admin override; on `/organizations/{orgId}/members/{memberId}`, non-owners cannot promote themselves to `owner` or `admin`.
4. List queries (`allow list`) never execute `get()` or `exists()` lookups; they validate `resource.data.orgOwnerId == request.auth.uid || request.auth.uid in resource.data.memberUids`.
5. PII isolation: support tickets, leads, contacts, and user profiles never allow blanket `isSignedIn()` reads.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/organizations/org-1/leads/lead-1`.
2. Authenticated user with `email_verified: false` attempting to create `/organizations/org-2`.
3. Non-member user reading `/organizations/org-1/leads/lead-1`.
4. Non-member user executing `list` on `/organizations/org-1/leads` without `where('memberUids', 'array-contains', uid)`.
5. User spoofing `ownerId` of another user when creating `/organizations/org-3`.
6. User attempting to inject a 1.5KB junk document ID (`isValidId` failure).
7. User attempting a Shadow Update adding an undeclared ghost field (`isAdmin: true`) to `/users/{uid}`.
8. User attempting to mutate immutable `createdAt` or `orgId` on lead update.
9. Viewer-role member attempting to delete a lead or modify organization settings.
10. Non-admin user attempting to list `/supportTickets` belonging to another organization.
11. Unverified user attempting to modify `suspended: false` on a suspended organization.
12. Oversized string (> 8000 chars) or oversized `memberUids` list (> 25) to cause resource exhaustion.
