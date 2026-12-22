# 0007. Community prescription reading

## Context

Many Pakistani prescriptions are handwritten, and patients and pharmacy
salesmen often can't read them. A wrong guess means the wrong medicine. A
place where people can post a photo and others help read it solves a real
access problem.

It also brings three risks the medicine database doesn't have:

- **Medical liability:** a community reading can be wrong, and someone may
  act on it.
- **Privacy:** a prescription photo often shows the patient's name, CNIC,
  phone number or address, and the photo's metadata can include where it
  was taken.
- **Moderation:** anything people upload can be abuse, spam or not a
  prescription at all.

## Decision

Phase 9 adds community prescription reading: upload a photo, add readings,
vote on them, verify one, comment, and report. The API is under
`/v1/prescriptions` and `/v1/transcriptions`.

### Community reading only, never medical advice

Every response that shows a prescription or its readings carries a
`disclaimer` field: upload, feed, detail, verify, and the readings and
comments lists. Short acknowledgements of a user's own action (a new
reading or comment, a vote, a report, a delete, a moderation) don't. Its
text is:

> Community reading only. NOT medical advice. Confirm with your doctor or
> pharmacist before acting on this.

Clients must show it on every screen that shows a prescription or a
reading. This is a hard requirement, not a style choice.

### Device-scoped identity, no accounts

Writes need an `X-Device-Id` header: an anonymous id the app creates once
per install (8–128 characters). It is not authentication. It only says
"the same install did this", for votes, delete-own and `isMine`.

- **No device id is ever returned.** Responses carry `isMine`, worked out
  from the request's own header. The one exception is `verifiedBy`, the
  first 8 characters of the verifier's id; the app shows "Verified by the
  community" rather than that value.
- **Path to accounts:** when pharmacist roles arrive (Phase 10 or later),
  a signed-in user's id replaces the device id in the same columns.
  Existing rows keep their device ids and are treated as anonymous.

### Images stored in Postgres

`PrescriptionImage.bytes` holds the image. It costs nothing and needs no
setup. Every upload is re-encoded before it is stored:

- The declared type must be JPEG or PNG, and so must the actual bytes; the
  file must be 5 MB or smaller and at most 40 megapixels.
- The EXIF orientation is applied, then all metadata (EXIF, GPS, ICC, XMP)
  is dropped.
- The longest side is capped at 1600 px, transparency becomes white, and
  the result is a JPEG at quality 80.

**Migration trigger:** move images to object storage (Cloudflare R2 or
Cloudinary) at 500 prescriptions, or when the database nears 1 GB (the
free Render plan's storage), whichever comes first. The API shape doesn't
change: `GET /v1/prescriptions/:id/image` would redirect or proxy instead.

### Verification is human

Nothing is ever verified automatically. Any device can verify a reading,
except the device that wrote it. Verifying sets the prescription to
`VERIFIED`. Verifying a different reading moves the mark to it and clears
the old one. Votes (+1 or −1, one per device, never on your own reading)
rank the readings; they never verify one.

### Moderation from day one

| Action | Who | Endpoint |
|--------|-----|----------|
| Report | Any device | `POST /v1/prescriptions/:id/report` |
| Delete | The uploading device, at any status | `DELETE /v1/prescriptions/:id` |
| Approve, reject or archive | Admin | `POST /v1/prescriptions/:id/moderate` |
| Review reports | Admin | `GET /v1/prescriptions/reports` |

- **Admin access** needs the `X-Admin-Token` header to equal the
  `ADMIN_TOKEN` environment variable. If the variable isn't set, those
  endpoints refuse everyone with 500, so a missing setting never opens
  them. An admin panel is a later phase.
- **Hidden statuses:** `REJECTED` and `ARCHIVED` prescriptions disappear
  from the feed, the detail, the image and every reading and comment
  endpoint (404). They stay in the admin reports list, and the feed shows
  them only when asked with `?status=`.
- **Reasons:** the moderation `reason` is written to the server log. There
  is no column for it yet.
- **Cache:** deleting or moderating clears the API's response cache, so the
  prescription leaves the 30-second feed cache at once.

### Privacy at upload

The upload form has a mandatory checkbox: "I confirm this image does not
contain patient name, CNIC, or other personal info — I have cropped or
blurred it." The app does not upload without it. There is no automatic
detection of personal details in this phase.

### Abuse limits

Uploads are limited to 10 per hour per IP (`UPLOAD_RATE_LIMIT` overrides
it), on top of the global 100 requests per minute. The API trusts the one
proxy in front of it on Render, so limits count per client.

## Consequences

- **Medical liability.** The disclaimer is only as good as its display.
  Every client must show it; the API can only send it. A future client
  that drops it breaks this decision.
- **Device ids are not secure.** Reinstalling the app, or sending any
  header, gives a new identity: a person can vote twice or verify their
  own reading from a second id. That is acceptable for an early version;
  a reputation system or accounts are needed before verification carries
  real weight.
- **Delete-own is only as strong as the device id.** Anyone who learns an
  uploader's id can delete their uploads. Ids are never returned, which
  keeps that hard.
- **Postgres grows with every image.** The trigger above says when to move
  images out. Until then, backups and the free plan's storage are the
  limits.
- **Removed images may stay cached.** The image is served with
  `Cache-Control: public, max-age=86400`, so a phone or proxy that already
  fetched it can keep showing it for up to a day after it is rejected or
  deleted.
- **Medicine links are not checked.** A reading that links "Panadol" may be
  wrong. If that becomes a trust problem, add a step to verify linked
  medicines (Phase 10 or later).
- **Personal details can still get through.** The checkbox depends on the
  uploader. Reports and admin rejection are the backstop, and the 24-hour
  image cache delays a takedown.
