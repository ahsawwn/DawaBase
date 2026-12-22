import 'dart:io';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../core/dio_client.dart';
import '../../../shared/widgets/overline.dart';
import '../providers/image_source_picker.dart';
import '../providers/prescriptions_providers.dart';
import '../widgets/disclaimer_banner.dart';
import '../widgets/multiline_decoration.dart';

/// The confirmation ADR-0007 requires before any upload.
const privacyConfirmation =
    'I confirm this image does not contain patient name, CNIC, or other personal info — '
    'I have cropped or blurred it.';

/// Upload a prescription photo: pick it, check it, confirm personal details
/// are hidden, and send it. Opens the new prescription when done.
class UploadPrescriptionScreen extends ConsumerStatefulWidget {
  const UploadPrescriptionScreen({super.key});

  @override
  ConsumerState<UploadPrescriptionScreen> createState() => _UploadPrescriptionScreenState();
}

class _UploadPrescriptionScreenState extends ConsumerState<UploadPrescriptionScreen> {
  final _city = TextEditingController();
  final _notes = TextEditingController();
  String? _imagePath;
  bool _confirmed = false;
  bool _uploading = false;
  String? _pickError;

  @override
  void dispose() {
    _city.dispose();
    _notes.dispose();
    super.dispose();
  }

  bool get _canUpload => _imagePath != null && _confirmed && !_uploading;

  Future<void> _pick(PhotoSource source) async {
    setState(() => _pickError = null);
    try {
      final path = await ref.read(photoPickerProvider)(source);
      if (path == null || !mounted) return;
      setState(() {
        _imagePath = path;
        // A new photo needs its own confirmation.
        _confirmed = false;
      });
    } on PhotoAccessDenied catch (e) {
      if (mounted) setState(() => _pickError = e.message);
    } catch (_) {
      if (mounted) setState(() => _pickError = "Couldn't open the photo. Please try again.");
    }
  }

  Future<void> _upload() async {
    if (!_canUpload) return;
    setState(() => _uploading = true);
    try {
      final created = await ref
          .read(prescriptionsRepositoryProvider)
          .upload(_imagePath!, city: _city.text, notes: _notes.text);
      ref.invalidate(prescriptionsFeedProvider);
      if (mounted) context.pushReplacement('/prescriptions/${created.id}');
    } catch (e) {
      if (!mounted) return;
      setState(() => _uploading = false);
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(ApiException.from(e).message)));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Upload prescription')),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(DawaSpacing.lg),
          children: [
            const DisclaimerBanner(),
            const SizedBox(height: DawaSpacing.lg),
            if (_imagePath == null) ..._pickStep(context) else ..._formStep(context),
          ],
        ),
      ),
    );
  }

  List<Widget> _pickStep(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    return [
      Text('Photograph a prescription you can\'t read', style: theme.textTheme.titleMedium),
      const SizedBox(height: DawaSpacing.xs),
      Text(
        'Crop or cover the patient\'s name, CNIC, phone number and address first.',
        style: theme.textTheme.bodyMedium?.copyWith(color: colors.textSecondary),
      ),
      const SizedBox(height: DawaSpacing.xl),
      _BigButton(
        key: const Key('take-photo'),
        icon: Icons.photo_camera_outlined,
        label: 'Take photo',
        onTap: () => _pick(PhotoSource.camera),
      ),
      const SizedBox(height: DawaSpacing.md),
      _BigButton(
        key: const Key('choose-photo'),
        icon: Icons.photo_library_outlined,
        label: 'Choose from gallery',
        onTap: () => _pick(PhotoSource.gallery),
      ),
      if (_pickError case final error?) ...[
        const SizedBox(height: DawaSpacing.lg),
        Text(
          error,
          key: const Key('pick-error'),
          style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.error),
        ),
      ],
    ];
  }

  List<Widget> _formStep(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    return [
      ClipRRect(
        borderRadius: BorderRadius.circular(DawaRadius.lg),
        child: Container(
          height: 280,
          color: colors.surface2,
          child: Image.file(
            File(_imagePath!),
            fit: BoxFit.contain,
            semanticLabel: 'The photo you picked',
            errorBuilder: (_, _, _) => Center(
              child: Icon(Icons.image_outlined, size: 40, color: colors.textTertiary),
            ),
          ),
        ),
      ),
      Align(
        alignment: Alignment.centerRight,
        child: TextButton.icon(
          key: const Key('retake'),
          onPressed: _uploading ? null : () => setState(() => _imagePath = null),
          icon: const Icon(Icons.refresh),
          label: const Text('Retake or choose another'),
        ),
      ),
      const SizedBox(height: DawaSpacing.sm),
      const Overline('Details (optional)'),
      const SizedBox(height: DawaSpacing.sm),
      TextField(
        key: const Key('city-field'),
        controller: _city,
        enabled: !_uploading,
        maxLength: 100,
        textCapitalization: TextCapitalization.words,
        decoration: const InputDecoration(labelText: 'City', hintText: 'e.g. Karachi', counterText: ''),
      ),
      const SizedBox(height: DawaSpacing.md),
      TextField(
        key: const Key('notes-field'),
        controller: _notes,
        enabled: !_uploading,
        maxLength: 200,
        minLines: 2,
        maxLines: 4,
        decoration: multilineDecoration(
          context,
          labelText: 'Notes',
          hintText: 'e.g. The second line is hard to read',
        ),
      ),
      const SizedBox(height: DawaSpacing.sm),
      // A Material, not a colored box, so the tile's ink splash shows.
      Material(
        color: colors.surface2,
        borderRadius: BorderRadius.circular(DawaRadius.lg),
        clipBehavior: Clip.antiAlias,
        child: CheckboxListTile(
          key: const Key('privacy-checkbox'),
          value: _confirmed,
          onChanged: _uploading ? null : (v) => setState(() => _confirmed = v ?? false),
          controlAffinity: ListTileControlAffinity.leading,
          contentPadding: const EdgeInsets.symmetric(horizontal: DawaSpacing.sm),
          title: Text(privacyConfirmation, style: theme.textTheme.bodyMedium),
        ),
      ),
      const SizedBox(height: DawaSpacing.xl),
      FilledButton.icon(
        key: const Key('upload-button'),
        onPressed: _canUpload ? _upload : null,
        icon: _uploading
            ? const SizedBox(
                width: 18,
                height: 18,
                child: CircularProgressIndicator(strokeWidth: 2),
              )
            : const Icon(Icons.cloud_upload_outlined),
        label: Text(_uploading ? 'Uploading…' : 'Upload'),
      ),
      if (!_confirmed) ...[
        const SizedBox(height: DawaSpacing.sm),
        Text(
          'Tick the box above to upload.',
          textAlign: TextAlign.center,
          style: theme.textTheme.bodySmall?.copyWith(color: colors.textSecondary),
        ),
      ],
    ];
  }
}

/// A full-width outlined button with a large icon, for the two ways to pick
/// a photo.
class _BigButton extends StatelessWidget {
  const _BigButton({super.key, required this.icon, required this.label, required this.onTap});

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return OutlinedButton(
      onPressed: onTap,
      style: OutlinedButton.styleFrom(
        padding: const EdgeInsets.symmetric(vertical: DawaSpacing.xl),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(DawaRadius.lg)),
      ),
      child: Column(
        children: [
          Icon(icon, size: 32),
          const SizedBox(height: DawaSpacing.sm),
          Text(label, style: Theme.of(context).textTheme.titleSmall),
        ],
      ),
    );
  }
}
