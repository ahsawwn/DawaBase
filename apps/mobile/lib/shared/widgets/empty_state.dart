import 'package:material_ui/material_ui.dart';

import '../../core/design_tokens.dart';

/// A centered icon, title and optional message, for a screen with nothing to
/// show. An optional action button sits underneath.
class EmptyState extends StatelessWidget {
  const EmptyState({
    super.key,
    this.icon = Icons.search_off,
    required this.title,
    this.message,
    this.actionLabel,
    this.onAction,
  });

  final IconData icon;
  final String title;
  final String? message;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(DawaSpacing.xxl),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 72,
              height: 72,
              decoration: BoxDecoration(color: colors.surface2, shape: BoxShape.circle),
              child: Icon(icon, size: 32, color: colors.textTertiary),
            ),
            const SizedBox(height: DawaSpacing.lg),
            Text(title, textAlign: TextAlign.center, style: theme.textTheme.titleMedium),
            if (message != null) ...[
              const SizedBox(height: DawaSpacing.xs),
              Text(
                message!,
                textAlign: TextAlign.center,
                style: theme.textTheme.bodyMedium?.copyWith(color: colors.textSecondary),
              ),
            ],
            if (actionLabel != null && onAction != null) ...[
              const SizedBox(height: DawaSpacing.xl),
              FilledButton(onPressed: onAction, child: Text(actionLabel!)),
            ],
          ],
        ),
      ),
    );
  }
}
