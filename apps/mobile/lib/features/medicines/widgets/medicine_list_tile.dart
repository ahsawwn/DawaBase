import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../shared/utils/dosage_form_format.dart';
import '../models/medicine.dart';
import '../models/medicine_preview.dart';
import 'medicine_name_hero.dart';

/// One medicine in the search results.
class MedicineListTile extends StatelessWidget {
  const MedicineListTile({super.key, required this.medicine});

  final Medicine medicine;

  @override
  Widget build(BuildContext context) => MedicineCard(
    id: medicine.id,
    name: medicine.name,
    strength: medicine.strength,
    dosageForm: medicine.dosageForm,
    manufacturer: medicine.manufacturer.name,
    verified: medicine.verified == true,
  );
}

/// A medicine as a tappable card: name, strength · form, and (when known)
/// the manufacturer, with a [VerifiedBadge] for verified records. Opens the
/// medicine's detail screen.
class MedicineCard extends StatelessWidget {
  const MedicineCard({
    super.key,
    required this.id,
    required this.name,
    required this.strength,
    required this.dosageForm,
    this.manufacturer,
    this.verified = false,
  });

  final int id;
  final String name;
  final String strength;
  final String dosageForm;
  final String? manufacturer;
  final bool verified;

  void _open(BuildContext context) {
    HapticFeedback.lightImpact();
    context.push(
      '/medicine/$id',
      extra: MedicinePreview(id: id, name: name, strength: strength, dosageForm: dosageForm),
    );
  }

  /// What a screen reader says for the card, e.g. "Medicine Axesom, 20 mg
  /// Capsule, made by Highnoon Laboratories, verified".
  String get semanticLabel => [
    'Medicine $name, $strength ${humanDosageForm(dosageForm)}',
    if (manufacturer != null) 'made by $manufacturer',
    if (verified) 'verified',
  ].join(', ');

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    return Semantics(
      container: true,
      button: true,
      label: semanticLabel,
      onTap: () => _open(context),
      excludeSemantics: true,
      child: _card(context, theme, colors),
    );
  }

  Widget _card(BuildContext context, ThemeData theme, DawaSemanticColors colors) {
    return Card(
      key: Key('medicine-tile-$id'),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => _open(context),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.lg, vertical: DawaSpacing.md),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    MedicineNameHero(id: id, name: name, maxLines: 1, style: theme.textTheme.titleLarge),
                    const SizedBox(height: DawaSpacing.xs),
                    Text(
                      '$strength \u00B7 ${humanDosageForm(dosageForm)}',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: theme.textTheme.bodyMedium?.copyWith(fontSize: 13, color: colors.textSecondary),
                    ),
                    if (manufacturer != null) ...[
                      const SizedBox(height: 2),
                      Text(
                        manufacturer!,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: theme.textTheme.bodySmall,
                      ),
                    ],
                  ],
                ),
              ),
              if (verified) ...[
                const SizedBox(width: DawaSpacing.sm),
                const VerifiedBadge(),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

/// A small "Verified" badge: check icon and label on a green tint. The word
/// is always shown, so the state never depends on color alone.
class VerifiedBadge extends StatelessWidget {
  const VerifiedBadge({super.key});

  @override
  Widget build(BuildContext context) {
    final success = DawaColors.of(context).success;
    final dark = Theme.of(context).brightness == Brightness.dark;
    return Semantics(
      label: 'Verified',
      excludeSemantics: true,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.sm, vertical: DawaSpacing.xs),
        decoration: BoxDecoration(
          // Tints keep the label at AA: 4.6:1 light, 5.2:1 dark.
          color: success.withValues(alpha: dark ? 0.18 : 0.08),
          borderRadius: BorderRadius.circular(DawaRadius.pill),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.verified, size: 14, color: success),
            const SizedBox(width: DawaSpacing.xs),
            Text(
              'Verified',
              style: Theme.of(context).textTheme.labelMedium?.copyWith(color: success, fontWeight: FontWeight.w600),
            ),
          ],
        ),
      ),
    );
  }
}
