import 'package:material_ui/material_ui.dart';

import '../../medicines/widgets/medicine_list_tile.dart';
import '../models/medicine_summary.dart';

/// One medicine inside a generic, category or manufacturer detail screen.
/// The same card as in search, without the manufacturer line (the API's
/// nested lists don't include it).
class MedicineSummaryTile extends StatelessWidget {
  const MedicineSummaryTile({super.key, required this.medicine});

  final MedicineSummary medicine;

  @override
  Widget build(BuildContext context) => MedicineCard(
        id: medicine.id,
        name: medicine.name,
        strength: medicine.strength,
        dosageForm: medicine.dosageForm,
        verified: medicine.verified == true,
      );
}
