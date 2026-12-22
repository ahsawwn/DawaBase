import 'package:material_ui/material_ui.dart';

import '../../core/design_tokens.dart';
import '../../core/dio_client.dart';

/// A failed load: an icon and title chosen from the error, a friendly
/// message, and a Retry button.
class ErrorState extends StatelessWidget {
  const ErrorState({super.key, required this.error, required this.onRetry});

  /// Usually an [ApiException]; anything else is shown as a generic failure.
  final Object error;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    final view = ErrorStateContent.of(error);
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(DawaSpacing.xxl),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 72,
              height: 72,
              decoration: BoxDecoration(
                color: theme.colorScheme.error.withValues(alpha: 0.12),
                shape: BoxShape.circle,
              ),
              child: Icon(view.icon, size: 32, color: theme.colorScheme.error),
            ),
            const SizedBox(height: DawaSpacing.lg),
            Text(view.title, textAlign: TextAlign.center, style: theme.textTheme.titleMedium),
            const SizedBox(height: DawaSpacing.xs),
            Text(
              view.message,
              textAlign: TextAlign.center,
              style: theme.textTheme.bodyMedium?.copyWith(color: colors.textSecondary),
            ),
            const SizedBox(height: DawaSpacing.xl),
            FilledButton.icon(
              onPressed: onRetry,
              icon: const Icon(Icons.refresh),
              label: const Text('Retry'),
            ),
          ],
        ),
      ),
    );
  }
}

/// What [ErrorState] shows for an error.
@immutable
class ErrorStateContent {
  const ErrorStateContent(this.icon, this.title, this.message);

  factory ErrorStateContent.of(Object error) {
    final e = ApiException.from(error);
    switch (e.code) {
      case 'NETWORK':
        return const ErrorStateContent(
          Icons.wifi_off,
          "Can't connect",
          "Couldn't reach the server. Check your connection.",
        );
      case 'TIMEOUT':
        return const ErrorStateContent(
          Icons.hourglass_empty,
          'Taking too long',
          'The server is taking too long. Try again.',
        );
      case 'NOT_FOUND':
        return ErrorStateContent(Icons.search_off, 'Not found', _messageOr(e));
      default:
        return ErrorStateContent(Icons.error_outline, 'Something went wrong', _messageOr(e));
    }
  }

  final IconData icon;
  final String title;
  final String message;

  static String _messageOr(ApiException e) =>
      e.message.isNotEmpty ? e.message : 'Something went wrong. Please try again.';
}
