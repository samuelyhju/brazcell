# Security Specification — Braz Cell Firestore Rules

## 1. Data Invariants
1. Public catalog visitors may only read `/products/{productId}` where `published == true` and `/settings/store`. They can never read unpublished products, `/admins`, or `/system/bootstrap`.
2. Only verified authenticated administrators (`isAdmin()`) can create, update, or delete `/products/{productId}` and update `/settings/store`.
3. Only verified authenticated owners (`isOwner()`) can authorize, promote, or remove `/admins/{adminUid}` records or execute ownership transfer in `/system/bootstrap`.
4. Once `/system/bootstrap.revoked` is set to `true` alongside a valid `/admins/{ownerUid}` record, it can never be reverted to `false`, permanently revoking the initial developer bootstrap email.
5. Every document ID must satisfy `^[a-zA-Z0-9_\-]+$` (`<= 128` chars) and every string field has strict `.size()` boundaries.
6. Client-supplied timestamps are rejected; `createdAt` and `updatedAt` must equal `request.time`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated product creation**: Anonymous client writes to `/products/p1` -> Denied (`request.auth == null`).
2. **Unverified email admin spoofing**: User with `email_verified: false` matching bootstrap email writes to `/products/p1` -> Denied (`email_verified == true` enforced).
3. **Shadow field injection on product**: Admin creates `/products/p1` with extra field `discountOverride: true` -> Denied (`keys().hasOnly(...)`).
4. **Price poisoning (negative or non-numeric)**: Admin sets `price: -50` or `price: "gratis"` -> Denied (`price >= 0 && (is int || is float)`).
5. **Unpublished product leak via list**: Unauthenticated user lists `/products` without `where('published', '==', true)` -> Denied (`resource.data.published == true || isAdmin()`).
6. **PII scraping on `/admins`**: Signed-in non-admin user runs `list` on `/admins` or `get` on another user's `/admins/{otherUid}` -> Denied.
7. **Self-promotion to Owner**: Non-admin user creates `/admins/{selfUid}` with `role: 'owner'` -> Denied (`isOwner()`).
8. **ID Poisoning**: Admin creates `/products/../../../etc/passwd` or 500-char ID -> Denied (`isValidId()`).
9. **Immutable field tampering**: Admin updates `/products/p1` changing `createdAt` -> Denied (`incoming().createdAt == existing().createdAt`).
10. **Settings shadow doc creation**: Admin creates `/settings/other` instead of `/settings/store` -> Denied (`settingId == 'store'`).
11. **Orphaned ownership transfer**: Owner sets `/system/bootstrap` to `revoked: true` with nonexistent `ownerUid` -> Denied (`existsAfter(/databases/$(database)/documents/admins/$(incoming().ownerUid))`).
12. **Bootstrap resurrection after revocation**: Any user attempts to update `/system/bootstrap.revoked` from `true` back to `false` -> Denied (terminal lock).
