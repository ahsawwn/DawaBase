import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../core/dio_client.dart';
import '../../../shared/widgets/overline.dart';
import '../../generics/models/medicine_summary.dart';
import '../models/transcription_confidence.dart';
import '../providers/prescriptions_providers.dart';
import '../widgets/disclaimer_banner.dart';
import '../widgets/medicine_picker_sheet.dart';
import '../widgets/prescription_image.dart';
import '../widgets/prescription_image_viewer.dart';
import '../widgets/reading_card.dart';

/// The API's limit on medicines per reading.
const maxLinkedMedicines = 20;

/// Write a reading of a prescription: what it says, how sure you are, and
/// optionally which DawaBase medicines it names.
class AddTranscriptionScreen extends ConsumerStatefulWidget {
  const AddTranscriptionScreen({super.key, required this.prescriptionId});

  final int prescriptionId;

  @override
  ConsumerState<AddTranscriptionScreen> createState() => _AddTranscriptionScreenState();
}

class _AddTranscriptionScreenState extends ConsumerState<AddTranscriptionScreen> {
  final _text = TextEditingController();
  TranscriptionConfidence _confidence = TranscriptionConfidence.medium;
  final _medicines = <MedicineSummary>[];
  bool _submitting = false;

  @override
  void initState() {
    super.initState();
    _text.addListener(() => setState(() {}));
  }

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  bool get _canSubmit => _text.text.trim().isNotEmpty && !_submitting;

  Future<void> _addMedicine() async {
    final picked = await showMedicinePicker(context);
    if (picked == null || !mounted) return;
    if (_medicines.any((m) => m.id == picked.id)) return;
    if (_medicines.length >= maxLinkedMedicines) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('A reading can link at most $maxLinkedMedicines medicines.')),
      );
      return;
    }
    setState(() => _medicines.add(picked));
  }

  Future<void> _submit() async {
    if (!_canSubmit) return;
    setState(() => _submitting = true);
    final id = widget.prescriptionId;
    try {
      await ref.read(prescriptionsRepositoryProvider).createTranscription(
            id,
            text: _text.text.trim(),
            confidence: _confidence,
            medicineIds: [for (final m in _medicines) m.id],
          );
      ref.invalidate(prescriptionDetailProvider(id));
      ref.invalidate(prescriptionTranscriptionsProvider(id));
      ref.invalidate(prescriptionsFeedProvider);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Reading added')));
      context.pop();
    } catch (e) {
      if (!mounted) return;
      setState(() => _submitting = false);
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(ApiException.from(e).message)));
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    final imageUrl = ref.watch(prescriptionsRepositoryProvider).imageUrl(widget.prescriptionId);
    return Scaffold(
      appBar: AppBar(title: const Text('Add a reading')),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(DawaSpacing.lg),
          children: [
            const DisclaimerBanner(),
            const SizedBox(height: DawaSpacing.lg),
            // The photo stays in view while typing; tap to zoom.
            GestureDetector(
              onTap: () => PrescriptionImageViewer.open(context, url: imageUrl, disclaimer: prescriptionDisclaimer),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(DawaRadius.lg),
                child: SizedBox(
                  height: 160,
                  width: double.infinity,
                  child: PrescriptionImage(url: imageUrl, fit: BoxFit.cover),
                ),
              ),
            ),
            const SizedBox(height: DawaSpacing.lg),
            TextField(
              key: const Key('reading-text'),
              controller: _text,
              enabled: !_submitting,
              autofocus: true,
              minLines: 5,
              maxLines: 12,
              maxLength: 5000,
              textCapitalization: TextCapitalization.sentences,
              decoration: const InputDecoration(
                hintText: 'Type what you read in the prescription...',
                alignLabelWithHint: true,
              ),
            ),
            const SizedBox(height: DawaSpacing.md),
            const Overline('How sure are you?'),
            const SizedBox(height: DawaSpacing.sm),
            SegmentedButton<TranscriptionConfidence>(
              key: const Key('confidence-selector'),
              segments: [
                for (final c in TranscriptionConfidence.values)
                  ButtonSegment(value: c, label: Text(c.label)),
              ],
              selected: {_confidence},
              onSelectionChanged: _submitting ? null : (s) => setState(() => _confidence = s.first),
              showSelectedIcon: false,
            ),
            const SizedBox(height: DawaSpacing.xl),
            const Overline('Medicines named (optional)'),
            const SizedBox(height: DawaSpacing.sm),
            if (_medicines.isNotEmpty) ...[
              MedicineChips(medicines: _medicines, onRemove: (m) => setState(() => _medicines.remove(m))),
              const SizedBox(height: DawaSpacing.sm),
            ] else
              Text(
                'Link the DawaBase medicines the prescription names, if you can tell.',
                style: theme.textTheme.bodySmall?.copyWith(color: colors.textSecondary),
              ),
            Align(
              alignment: Alignment.centerLeft,
              child: TextButton.icon(
                key: const Key('add-medicine'),
                onPressed: _submitting ? null : _addMedicine,
                icon: const Icon(Icons.add),
                label: const Text('Add medicine'),
              ),
            ),
            const SizedBox(height: DawaSpacing.xl),
            FilledButton.icon(
              key: const Key('submit-reading'),
              onPressed: _canSubmit ? _submit : null,
              icon: _submitting
                  ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2))
                  : const Icon(Icons.send_outlined),
              label: Text(_submitting ? 'Submitting…' : 'Submit reading'),
            ),
          ],
        ),
      ),
    );
  }
}
