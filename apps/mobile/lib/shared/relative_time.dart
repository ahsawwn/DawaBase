import 'formatters.dart';

/// How long ago [time] was, shortly: "just now", "5m ago", "3h ago",
/// "2d ago". After four weeks it gives the date instead, e.g. "2026-11-02".
String formatRelative(DateTime time, {DateTime? now}) {
  final diff = (now ?? DateTime.now()).difference(time);
  if (diff.inMinutes < 1) return 'just now';
  if (diff.inHours < 1) return '${diff.inMinutes}m ago';
  if (diff.inDays < 1) return '${diff.inHours}h ago';
  if (diff.inDays < 28) return '${diff.inDays}d ago';
  return formatDate(time.toUtc().toIso8601String())!;
}
