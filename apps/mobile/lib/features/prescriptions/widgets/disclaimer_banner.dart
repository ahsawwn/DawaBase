import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';

/// The text the API sends in `disclaimer`, for screens that show it before
/// any response has arrived.
const prescriptionDisclaimer =
    'Community reading only. NOT medical advice. Confirm with your doctor or pharmacist before acting on this.';

/// "NOT medical advice", on an amber tint. ADR-0007 requires it on every
/// screen that shows a prescription or a reading, so it is never dismissible.
class DisclaimerBanner extends StatelessWidget {
  const DisclaimerBanner({super.key, this.text = prescriptionDisclaimer});

  /// Prefer the API's own `disclaimer` when the screen has one.
  final String text;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final warning = DawaColors.of(context).warning;
    final dark = theme.brightness == Brightness.dark;
    return Semantics(
      container: true,
      label: 'Warning: $text',
      excludeSemantics: true,
      child: Container(
        key: const Key('disclaimer-banner'),
        width: double.infinity,
        padding: const EdgeInsets.all(DawaSpacing.md),
        decoration: BoxDecoration(
          // Tinted so the warning color stays readable: the text is the
          // theme's warning color, AA on both tints.
          color: warning.withValues(alpha: dark ? 0.16 : 0.08),
          borderRadius: BorderRadius.circular(DawaRadius.lg),
          border: Border.all(color: warning.withValues(alpha: 0.4)),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(Icons.warning_amber_rounded, size: 20, color: warning),
            const SizedBox(width: DawaSpacing.sm),
            Expanded(
              child: Text(
                text,
                style: theme.textTheme.bodySmall?.copyWith(color: warning, fontWeight: FontWeight.w600),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
