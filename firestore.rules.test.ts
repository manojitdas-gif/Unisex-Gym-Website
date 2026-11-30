// Specification test matrix for Firestore security rules verification.
// Verifies that all Dirty Dozen adversarial payloads fail with PERMISSION_DENIED.

export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated read on /enquiries', op: 'get', path: 'enquiries/enq-1', auth: null, expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin signed-in list on /enquiries', op: 'list', path: 'enquiries', auth: { uid: 'user1', email: 'visitor@example.com', email_verified: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Enquiry create with ghost field isAdmin', op: 'create', path: 'enquiries/enq-2', payload: { isAdmin: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Enquiry create bypassing status=New', op: 'create', path: 'enquiries/enq-3', payload: { status: 'Converted' }, expected: 'PERMISSION_DENIED' },
  { name: 'Enquiry create with forged createdAt timestamp', op: 'create', path: 'enquiries/enq-4', payload: { createdAt: '2020-01-01' }, expected: 'PERMISSION_DENIED' },
  { name: 'Enquiry create with oversized message (>1000 chars)', op: 'create', path: 'enquiries/enq-5', payload: { messageLen: 2000 }, expected: 'PERMISSION_DENIED' },
  { name: 'Unverified email spoofing owner write on /siteContent/main', op: 'update', path: 'siteContent/main', auth: { uid: 'spoof', email: 'manojitdae@gmail.com', email_verified: false }, expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin privilege escalation on /admins/{uid}', op: 'create', path: 'admins/user1', auth: { uid: 'user1', email: 'user1@example.com', email_verified: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin tampering with /membershipPlans', op: 'update', path: 'membershipPlans/monthly', auth: { uid: 'user1', email: 'user1@example.com', email_verified: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin deleting /reviews', op: 'delete', path: 'reviews/rev-1', auth: { uid: 'user1', email: 'user1@example.com', email_verified: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Oversized array in /programs benefits (>10)', op: 'create', path: 'programs/p-1', payload: { benefitsCount: 15 }, expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin updating enquiry status', op: 'update', path: 'enquiries/enq-1', auth: { uid: 'user1', email: 'user1@example.com', email_verified: true }, expected: 'PERMISSION_DENIED' },
];
