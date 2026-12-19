# Zenvora Firestore Security Specification

## 1. Data Invariants
1. User profiles at `/users/{userId}` are strictly owned by `userId` (`request.auth.uid == userId`) or readable/manageable by verified admins (`isAdmin()`).
2. No user can assign themselves admin privileges or write to `/admins/{adminUid}` unless already an admin.
3. Animals (`/users/{userId}/animals/{animalId}`) and Health Logs (`/users/{userId}/healthLogs/{logId}`) inherit ownership strictly from parent `userId` and must store `ownerId == userId`.
4. Consultations (`/consultations/{consultId}`) must bind `ownerId == request.auth.uid` on create; members cannot spoof `vetReply` or mark a consultation `replied`. Only admins can write `vetReply` or transition status to `replied`.
5. Contact Inquiries (`/inquiries/{inquiryId}`) may be submitted publicly with strict field validation and `status == 'new'`, and are readable/listable/updatable/deletable strictly by admins to protect PII.
6. Deleted Account records (`/deletedAccounts/{recordId}`) must bind `uid == request.auth.uid` on create and are readable/listable strictly by admins.
7. Subscription Events (`/subscriptionEvents/{eventId}`) must bind `uid == request.auth.uid` on create and are readable/listable only by the owning member or admins.
8. Every write validates exact key sets (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update), strict string sizes, valid ID regex (`^[a-zA-Z0-9_\\-]+$`), and server timestamps (`request.time`).

## 2. The Dirty Dozen Adversarial Payloads
1. **Admin Spoofing on Signup**: Creating `/admins/{attackerUid}` as a non-admin user -> `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: Request with `email: 'abbasjanson03555@gmail.com'` and `email_verified: false` -> `PERMISSION_DENIED`.
3. **Cross-User Profile Read**: Authenticated user A reading `/users/{userB}` -> `PERMISSION_DENIED`.
4. **Blanket User List Scraping**: Non-admin running `list` on `/users` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: Updating `/users/{uid}` with `{ isAdmin: true }` -> `PERMISSION_DENIED`.
6. **Immutable Field Mutation**: Updating `/users/{uid}` changing `uid` or `createdAt` -> `PERMISSION_DENIED`.
7. **Consultation Owner Spoofing**: User A creating `/consultations/{id}` with `ownerId: userB` -> `PERMISSION_DENIED`.
8. **Fake Vet Reply Injection**: Member updating their consultation with `vetReply: 'Take antibiotics'` -> `PERMISSION_DENIED`.
9. **Inquiry PII Read**: Non-admin attempting `get` or `list` on `/inquiries` -> `PERMISSION_DENIED`.
10. **ID Poisoning Attack**: Creating `/users/{uid}/animals/` with a 500-char ID or invalid characters -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Creating a health log with client timestamp instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
12. **Terminal State Bypass**: Updating a `closed` consultation as a non-admin member -> `PERMISSION_DENIED`.

## 3. Verification Note
Security rules are linted with `@firebase/eslint-plugin-security-rules` and enforced in `firestore.rules`.
