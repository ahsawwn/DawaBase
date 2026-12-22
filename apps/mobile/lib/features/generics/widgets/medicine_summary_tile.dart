import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../shared/utils/dosage_form_format.dart';
import '../../medicines/widgets/medicine_list_tile.dart';
import '../models/medicine_summary.dart';

/// One medicine inside a generic, category or manufacturer detail screen.
class MedicineSummaryTile extends StatelessWidget {
  const MedicineSummaryTile({super.key, required this.medicine});

  final MedicineSummary medicine;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(Icons.medication_outlined, color: Theme.of(context).colorScheme.primary),
      title: Text(medicine.name, style: const TextStyle(fontWeight: FontWeight.bold)),
      subtitle: Text('${medicine.strength} · ${humanDosageForm(medicine.dosageForm)}'),
      trailing: medicine.verified == true ? const VerifiedChip() : null,
      onTap: () => context.push('/medicine/${medicine.id}'),
    );
  }
}
