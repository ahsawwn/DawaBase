/// How fresh a medicine's data is, from its `lastSyncedAt`.
///
/// Synced within 7 days: a neutral "Synced today" / "Synced 3 days ago".
/// More than 30 days ago: a warning that the data may be stale. In between,
/// or never synced: no badge; the provenance card still shows the date.
/// Matches the API's default SYNC_STALE_DAYS of 30 (ADR-0008).
class SyncFreshness {
  const SyncFreshness(this.label, {required this.stale});

  final String label;
  final bool stale;
}

const _freshDays = 7;
const _staleDays = 30;

SyncFreshness? syncFreshness(String? lastSyncedAt, {DateTime? now}) {
  if (lastSyncedAt == null) return null;
  final synced = DateTime.tryParse(lastSyncedAt);
  if (synced == null) return null;
  final days = (now ?? DateTime.now()).toUtc().difference(synced.toUtc()).inDays;
  final ago = switch (days) {
    <= 0 => 'today',
    1 => '1 day ago',
    _ => '$days days ago',
  };
  if (days > _staleDays) return SyncFreshness('Data may be stale (last synced $ago)', stale: true);
  if (days < _freshDays) return SyncFreshness('Synced $ago', stale: false);
  return null;
}
