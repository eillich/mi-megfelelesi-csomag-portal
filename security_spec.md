# Security Specification (`ugyek` & `ugyek/{ugyId}/munkavallalok`)

## 1. Data Invariants
1. Only authenticated, email-verified users (`request.auth != null && request.auth.token.email_verified == true`) may access Firestore.
2. Every `ugyek/{ugyId}` document belongs to a single lawyer (`ugyved_uid == request.auth.uid`). No other user may read, list, create, update, or delete it.
3. `ugyved_uid` and `letrehozva` are immutable after document creation.
4. `ugyek/{ugyId}/munkavallalok/{munkavallaloId}` inherits ownership strictly from the parent `ugyek/{ugyId}` document via `get()`.
5. Unknown/shadow fields are rejected on every create and update via `keys().hasAll(...)`, `keys().hasOnly(...)`, and `affectedKeys().hasOnly(...)`.
6. Once `allapot == 'lezarva'`, the case document is terminal and cannot be modified further.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read on `/ugyek/{ugyId}`.
2. Unverified email user attempting to create `/ugyek/{ugyId}`.
3. Authenticated lawyer B reading lawyer A's `/ugyek/{ugyId}`.
4. Creating `/ugyek/{ugyId}` with `ugyved_uid` spoofed to another UID.
5. Creating `/ugyek/{ugyId}` with an oversized `ceg_nev` (> 200 chars) or `leiras` (> 10000 chars).
6. Creating `/ugyek/{ugyId}` with a client-forged `letrehozva` timestamp not equal to `request.time`.
7. Shadow update adding an extra field `isAdmin: true` to `/ugyek/{ugyId}`.
8. Mutating `ugyved_uid` or `letrehozva` during an update on `/ugyek/{ugyId}`.
9. Updating `/ugyek/{ugyId}` after `allapot == 'lezarva'`.
10. Invalid document ID containing path traversal or exceeding 128 chars.
11. Lawyer B reading or writing `/ugyek/{ugyId}/munkavallalok/{empId}` belonging to Lawyer A.
12. Creating `/ugyek/{ugyId}/munkavallalok/{empId}` with missing `elvegezte` or an extra shadow field.
