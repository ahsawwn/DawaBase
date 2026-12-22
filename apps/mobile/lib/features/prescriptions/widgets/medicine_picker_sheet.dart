import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../core/dio_client.dart';
import '../../../shared/utils/dosage_form_format.dart';
import '../../generics/models/medicine_summary.dart';
import '../../medicines/models/medicine.dart';
import '../../medicines/providers/medicines_providers.dart';

/// A bottom sheet to find a DawaBase medicine by name. Returns the one
/// tapped, or null if dismissed.
Future<MedicineSummary?> showMedicinePicker(BuildContext context) => showModalBottomSheet<MedicineSummary>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      builder: (_) => const FractionallySizedBox(heightFactor: 0.85, child: MedicinePickerSheet()),
    );

class MedicinePickerSheet extends ConsumerStatefulWidget {
  const MedicinePickerSheet({super.key});

  @override
  ConsumerState<MedicinePickerSheet> createState() => _MedicinePickerSheetState();
}

class _MedicinePickerSheetState extends ConsumerState<MedicinePickerSheet> {
  Timer? _debounce;
  String _query = '';
  Future<List<Medicine>>? _results;

  @override
  void dispose() {
    _debounce?.cancel();
    super.dispose();
  }

  void _onChanged(String text) {
    _debounce?.cancel();
    _debounce = Timer(searchDebounce, () {
      final q = text.trim();
      if (!mounted || q == _query) return;
      setState(() {
        _query = q;
        _results = q.isEmpty
            ? null
            : ref.read(medicinesRepositoryProvider).search(q: q, limit: 20).then((page) => page.items);
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, 0, DawaSpacing.lg, DawaSpacing.sm),
            child: Text('Link a medicine', style: theme.textTheme.titleMedium),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.lg),
            child: TextField(
              key: const Key('medicine-picker-search'),
              autofocus: true,
              onChanged: _onChanged,
              textInputAction: TextInputAction.search,
              decoration: const InputDecoration(
                prefixIcon: Icon(Icons.search),
                hintText: 'Search by medicine name',
              ),
            ),
          ),
          const SizedBox(height: DawaSpacing.sm),
          Expanded(
            child: _results == null
                ? Center(
                    child: Text(
                      'Type a name, e.g. Panadol',
                      style: theme.textTheme.bodyMedium?.copyWith(color: colors.textSecondary),
                    ),
                  )
                : FutureBuilder<List<Medicine>>(
                    future: _results,
                    builder: (context, snap) {
                      if (snap.connectionState != ConnectionState.done) {
                        return const Center(child: CircularProgressIndicator());
                      }
                      if (snap.hasError) {
                        return Center(child: Text(ApiException.from(snap.error!).message));
                      }
                      final items = snap.data!;
                      if (items.isEmpty) {
                        return Center(child: Text('No medicine matches "$_query".'));
                      }
                      return ListView.builder(
                        itemCount: items.length,
                        itemBuilder: (context, i) {
                          final m = items[i];
                          return ListTile(
                            key: Key('medicine-option-${m.id}'),
                            title: Text(m.name),
                            subtitle: Text(
                              '${m.strength} \u00B7 ${humanDosageForm(m.dosageForm)} \u00B7 ${m.manufacturer.name}',
                            ),
                            onTap: () => Navigator.of(context).pop(
                              MedicineSummary(
                                id: m.id,
                                name: m.name,
                                strength: m.strength,
                                dosageForm: m.dosageForm,
                                verified: m.verified,
                              ),
                            ),
                          );
                        },
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
