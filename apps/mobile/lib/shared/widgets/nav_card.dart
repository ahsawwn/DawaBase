import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/design_tokens.dart';

/// A tappable card that opens another screen: a [leading] mark in a rounded
/// square, a title, an optional subtitle and a chevron.
///
/// Used by the browse hub and by the generic, category and manufacturer
/// lists.
class NavCard extends StatelessWidget {
  const NavCard({
    super.key,
    required this.leading,
    required this.title,
    this.subtitle,
    this.subtitleMaxLines = 2,
    required this.onTap,
  });

  /// An icon or a short label (an initial), drawn in the primary color.
  final Widget leading;
  final String title;
  final String? subtitle;
  final int subtitleMaxLines;
  final VoidCallback onTap;

  /// A [NavCard] leading mark: the first letter of [name].
  static Widget initialOf(String name) => _Initial(name);

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    final subtitle = this.subtitle;
    void tap() {
      HapticFeedback.selectionClick();
      onTap();
    }

    return Semantics(
      container: true,
      button: true,
      label: [title, if (subtitle != null && subtitle.isNotEmpty) subtitle].join(', '),
      onTap: tap,
      excludeSemantics: true,
      child: Card(
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: tap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.lg, vertical: DawaSpacing.md),
            child: Row(
              children: [
                Container(
                  width: 40,
                  height: 40,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: colors.surface2,
                    borderRadius: BorderRadius.circular(DawaRadius.md),
                  ),
                  child: IconTheme.merge(
                    data: IconThemeData(color: theme.colorScheme.primary, size: 22),
                    child: DefaultTextStyle.merge(
                      style: theme.textTheme.titleMedium?.copyWith(color: theme.colorScheme.primary),
                      child: leading,
                    ),
                  ),
                ),
                const SizedBox(width: DawaSpacing.lg),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(title, style: theme.textTheme.titleMedium),
                      if (subtitle != null && subtitle.isNotEmpty) ...[
                        const SizedBox(height: 2),
                        Text(
                          subtitle,
                          maxLines: subtitleMaxLines,
                          overflow: TextOverflow.ellipsis,
                          style: theme.textTheme.bodyMedium?.copyWith(fontSize: 13, color: colors.textSecondary),
                        ),
                      ],
                    ],
                  ),
                ),
                const SizedBox(width: DawaSpacing.sm),
                Icon(Icons.chevron_right, color: colors.textTertiary),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _Initial extends StatelessWidget {
  const _Initial(this.name);

  final String name;

  @override
  Widget build(BuildContext context) {
    final trimmed = name.trim();
    // The initial repeats the title, so screen readers skip it.
    return ExcludeSemantics(
      child: Text(trimmed.isEmpty ? '?' : trimmed.characters.first.toUpperCase()),
    );
  }
}
