import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../shared/relative_time.dart';
import '../../medicines/widgets/medicine_list_tile.dart';
import '../models/prescription.dart';
import 'prescription_image.dart';

/// A prescription in the feed: thumbnail, number, place and age, and how far
/// its reading has got. Opens the prescription's detail screen.
class PrescriptionCard extends StatelessWidget {
  const PrescriptionCard({super.key, required this.prescription, required this.imageUrl, this.now});

  final Prescription prescription;
  final String imageUrl;

  /// For tests; defaults to the current time.
  final DateTime? now;

  String get _readings {
    final n = prescription.transcriptionCount;
    return n == 0 ? 'Needs reading' : '$n reading${n == 1 ? '' : 's'}';
  }

  String get _placeAndAge => [
        if (prescription.city case final city? when city.isNotEmpty) city,
        formatRelative(prescription.createdAt, now: now),
      ].join(' \u00B7 ');

  /// What a screen reader says, e.g. "Prescription 12, Karachi, 3h ago,
  /// 2 readings, verified by the community".
  String get semanticLabel => [
        'Prescription ${prescription.id}',
        _placeAndAge.replaceAll(' \u00B7 ', ', '),
        _readings,
        if (prescription.hasVerifiedReading) 'verified by the community',
      ].join(', ');

  void _open(BuildContext context) {
    HapticFeedback.lightImpact();
    context.push('/prescriptions/${prescription.id}');
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    final needsReading = prescription.transcriptionCount == 0;
    return Semantics(
      container: true,
      button: true,
      label: semanticLabel,
      onTap: () => _open(context),
      excludeSemantics: true,
      child: Card(
        key: Key('prescription-card-${prescription.id}'),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: () => _open(context),
          child: Padding(
            padding: const EdgeInsets.all(DawaSpacing.md),
            child: Row(
              children: [
                ClipRRect(
                  borderRadius: BorderRadius.circular(DawaRadius.md),
                  child: PrescriptionImage(url: imageUrl, width: 64, height: 64, compact: true),
                ),
                const SizedBox(width: DawaSpacing.md),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Prescription #${prescription.id}', style: theme.textTheme.titleMedium),
                      const SizedBox(height: 2),
                      Text(
                        _placeAndAge,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: theme.textTheme.bodySmall?.copyWith(color: colors.textSecondary),
                      ),
                      const SizedBox(height: DawaSpacing.xs),
                      Text(
                        prescription.hasVerifiedReading ? '$_readings \u00B7 Verified by the community' : _readings,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: needsReading ? colors.warning : colors.textSecondary,
                          fontWeight: needsReading ? FontWeight.w600 : null,
                        ),
                      ),
                      // Under the text, not beside it: at large text sizes a
                      // trailing badge leaves no room for the title.
                      if (prescription.hasVerifiedReading) ...[
                        const SizedBox(height: DawaSpacing.sm),
                        // Shrinks, never clips, if even this column is too
                        // narrow for it (2x text on a small phone).
                        const FittedBox(
                          fit: BoxFit.scaleDown,
                          alignment: Alignment.centerLeft,
                          child: VerifiedBadge(),
                        ),
                      ],
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
