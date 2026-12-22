import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../shared/utils/dosage_form_format.dart';
import '../models/medicine.dart';

/// One medicine in the search results.
class MedicineListTile extends StatelessWidget {
  const MedicineListTile({super.key, required this.medicine});

  final Medicine medicine;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return ListTile(
      leading: Icon(Icons.medication_outlined, color: theme.colorScheme.primary),
      title: Text(medicine.name, style: const TextStyle(fontWeight: FontWeight.bold)),
      subtitle: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('${medicine.strength} · ${humanDosageForm(medicine.dosageForm)}'),
          Text(
            medicine.manufacturer.name,
            style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.outline),
          ),
        ],
      ),
      trailing: medicine.verified == true ? const VerifiedChip() : null,
      onTap: () => context.push('/medicine/${medicine.id}'),
    );
  }
}

/// A small "✓ Verified" badge.
class VerifiedChip extends StatelessWidget {
  const VerifiedChip({super.key});

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(
        color: scheme.primaryContainer,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        '✓ Verified',
        style: Theme.of(context).textTheme.labelSmall?.copyWith(color: scheme.onPrimaryContainer),
      ),
    );
  }
}
