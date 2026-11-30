# Firestore Security Specification — MAXX FITNESS UNISEX GYM

## Data Invariants
1. **PII Isolation on Enquiries**: All enquiry submissions (`enquiries/{enquiryId}`) contain visitor PII (`fullName`, `phone`, `email`, `message`). Public visitors may ONLY `create` valid enquiries with `status == 'New'` and server timestamp `createdAt == request.time`. Only verified admins (`isAdmin()`) may `get`, `list`, `update`, or `delete` enquiries.
2. **Public Catalog Read-Only for Visitors**: Public gym content (`siteContent`, `programs`, `trainers`, `membershipPlans`, `gallery`, `reviews`, `transformations`) is readable by anyone (`allow get, list: if true`), and strictly writable (`create`, `update`, `delete`) only by verified admins (`isAdmin()`).
3. **Strict Key & Size Bounds**: Every document write validates exact allowed/required keys (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update) and bounds every string and list length to prevent storage exhaustion or shadow field injection.
4. **Verified Admin Identity**: Admin checks require `request.auth != null && request.auth.token.email_verified == true` and either match the primary owner email (`manojitdae@gmail.com`) or exist in `/admins/{request.auth.uid}`. Self-promotion into `/admins` is blocked for non-admins.
5. **Immutable Audit Timestamps**: `createdAt` is verified against `request.time` on create and cannot be altered on update; `updatedAt` must equal `request.time` on update.

## Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read (`get` or `list`) on `/enquiries`.
2. Signed-in non-admin user attempting `get` or `list` on `/enquiries`.
3. Public enquiry creation injecting a ghost admin field (`{ ..., isAdmin: true }`).
4. Public enquiry creation attempting to bypass initial status (`{ ..., status: 'Converted' }`).
5. Public enquiry creation with a spoofed `createdAt` timestamp not equal to `request.time`.
6. Public enquiry creation with an oversized `message` (> 1000 chars) or invalid document ID (> 128 chars or special chars).
7. Signed-in user with `email_verified: false` claiming admin email to write `/siteContent/main`.
8. Non-admin signed-in user attempting to create a document in `/admins/{uid}` (self-privilege escalation).
9. Non-admin signed-in user attempting to update `/membershipPlans/{id}` price or `isPopular`.
10. Non-admin attempting to delete a `/reviews/{id}` document.
11. Admin attempt to write a `/programs/{id}` document with > 10 items in `benefits` array or unvalidated extra key.
12. Non-admin attempt to update an enquiry's `status` field.
