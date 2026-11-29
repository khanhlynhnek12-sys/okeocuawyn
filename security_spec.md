# Security Specification · Ổ kẹo của Wyn

## 1. Data Invariants
1. **Default-Deny Safety Net**: All unspecified paths under `/databases/{database}/documents` are denied read and write access (`allow read, write: if false;`).
2. **Verified Admin Gate**: Only authenticated Google accounts with `email_verified == true` and email `khanhlynhnek12@gmail.com` (or registered in `/admins/{uid}`) may create/edit/delete characters, edit `siteConfig/main`, manage `musicTracks`, or delete `feedbacks`.
3. **Immutable Character Metadata on Visitor Likes**: Anonymous/public visitors may ONLY modify `likesCount` (+1 or -1, non-negative) and `updatedAt` (`request.time`) on `/characters/{characterId}`. They cannot alter `name`, `flavor`, `genre`, `imageUrl`, `backstory`, `firstMessage`, `characterLink`, `isPublic`, or `createdAt`.
4. **Immutable Love Feedbacks**: Visitors may create `/feedbacks/{feedbackId}` with strict schema, enum (`mood`), bounded `rating` (1..5), bounded `message` (<= 600 chars), `isPublic == true`, and server timestamp `createdAt == request.time`. Visitors cannot update or delete existing feedbacks.
5. **Bounded Strings & IDs**: Every document ID matches `^[a-zA-Z0-9_\\-]+$` with max length 128; every string field has an explicit `.size()` ceiling.
6. **Public Query Enforcement**: `allow list` on `characters`, `feedbacks`, and `musicTracks` explicitly evaluates `resource.data.isPublic == true` without `get()` or `exists()` lookups.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Ghost Field on Character Create**: Admin/attacker adds `isAdmin: true` to `/characters/{id}`. Rejected by `data.keys().hasOnly(...)`.
2. **Unverified Admin Email Spoof**: Token has `email: "khanhlynhnek12@gmail.com"` but `email_verified: false`. Rejected by `request.auth.token.email_verified == true`.
3. **Public Like Tampering**: Visitor tries to set `likesCount: 99999` in a single update on `/characters/{id}`. Rejected by `+1 / -1` delta invariant.
4. **Public Character Defacement**: Visitor attempts to update `name` or `characterLink` alongside `likesCount` on `/characters/{id}`. Rejected by `affectedKeys().hasOnly(['likesCount', 'updatedAt'])`.
5. **Negative Likes Injection**: Visitor attempts to decrement `likesCount` from `0` to `-1`. Rejected by `incoming().likesCount >= 0`.
6. **Feedback Client-Clock Spoof**: Visitor sends `createdAt: 1700000000000` instead of `request.time`. Rejected by `incoming().createdAt == request.time`.
7. **Feedback Oversized Payload**: Visitor sends `message` of 2000 characters. Rejected by `data.message.size() <= 600`.
8. **Invalid Feedback Mood Enum**: Visitor sends `mood: "malicious"`. Rejected by `data.mood in ['sweet', 'heart', 'spicy', 'touching', 'sparkle']`.
9. **Feedback Deletion by Non-Admin**: Visitor calls `deleteDoc` on `/feedbacks/{id}`. Rejected by `isAdmin()`.
10. **Non-Admin Music Track Injection**: Non-admin calls `setDoc` on `/musicTracks/{id}`. Rejected by `isAdmin()`.
11. **Oversized Document ID Poisoning**: Request targets `/characters/${'a'.repeat(200)}`. Rejected by `isValidId()`.
12. **Reading Unlisted/Arbitrary Config Doc**: Request targets `get` on `/siteConfig/secretDoc`. Rejected by `configId == 'main'`.
