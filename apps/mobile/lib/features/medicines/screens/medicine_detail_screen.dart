import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/dio_client.dart';
import '../../../shared/formatters.dart';
import '../../../shared/utils/dosage_form_format.dart';
import '../../../shared/widgets/error_view.dart';
import '../models/medicine.dart';
import '../providers/medicines_providers.dart';
import '../widgets/medicine_list_tile.dart';

/// Everything known about one medicine, with where the data came from.
class MedicineDetailScreen extends ConsumerWidget {
  const MedicineDetailScreen({super.key, required this.id});

  final int id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final medicine = ref.watch(medicineDetailProvider(id));
    return Scaffold(
      appBar: AppBar(title: Text(medicine.valueOrNull?.name ?? 'Medicine')),
      body: medicine.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, _) => ErrorView(
          message: ApiException.from(error).message,
          onRetry: () => ref.invalidate(medicineDetailProvider(id)),
        ),
        data: (m) => _MedicineDetails(medicine: m),
      ),
    );
  }
}

class _MedicineDetails extends StatelessWidget {
  const _MedicineDetails({required this.medicine});

  final Medicine medicine;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final m = medicine;
    final source = m.source;
    final verifiedBy = m.verifiedBy;
    final verifiedOn = formatDate(m.verifiedAt);
    final price = formatPricePkr(m.pricePkr);
    final description = m.description;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(m.name, style: theme.textTheme.headlineSmall),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          children: [
            Chip(label: Text(m.strength)),
            Chip(label: Text(humanDosageForm(m.dosageForm))),
          ],
        ),
        if (m.verified == true) ...[
          const SizedBox(height: 12),
          Card(
            color: theme.colorScheme.primaryContainer,
            child: ListTile(
              leading: const VerifiedChip(),
              title: Text(
                [
                  if (verifiedBy != null) 'by $verifiedBy',
                  if (verifiedOn != null) 'on $verifiedOn',
                ].join(' '),
              ),
            ),
          ),
        ],
        const SizedBox(height: 12),
        Card(
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 8),
            child: Column(
              children: [
                _InfoRow(label: 'Generic', value: m.generic.name),
                _InfoRow(label: 'Manufacturer', value: m.manufacturer.name),
                if (m.category != null) _InfoRow(label: 'Category', value: m.category!.name),
                if (m.packSize != null) _InfoRow(label: 'Pack size', value: m.packSize!),
                if (price != null) _InfoRow(label: 'Price', value: price),
              ],
            ),
          ),
        ),
        if (description != null && description.isNotEmpty) ...[
          const SizedBox(height: 16),
          Text('Description', style: theme.textTheme.titleMedium),
          const SizedBox(height: 4),
          Text(description),
        ],
        if (source != null) ...[
          const SizedBox(height: 16),
          _Provenance(medicine: m, source: source),
        ],
        const SizedBox(height: 24),
        Text(
          [
            if (source != null) 'Data source: ${source.name}.',
            'See github.com/ahsawwn/DawaBase.',
          ].join(' '),
          style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.outline),
          textAlign: TextAlign.center,
        ),
      ],
    );
  }
}

class _InfoRow extends StatelessWidget {
  const _InfoRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 112,
            child: Text(label, style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.outline)),
          ),
          Expanded(child: Text(value, style: theme.textTheme.bodyMedium)),
        ],
      ),
    );
  }
}

/// Where this record came from: source, links, record id, last sync.
class _Provenance extends StatelessWidget {
  const _Provenance({required this.medicine, required this.source});

  final Medicine medicine;
  final MedicineSourceRef source;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final homepage = source.homepageUrl;
    final sourceUrl = medicine.sourceUrl;
    final recordId = medicine.sourceRecordId;
    final synced = formatDate(medicine.lastSyncedAt);

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Source', style: theme.textTheme.titleMedium),
            const SizedBox(height: 4),
            Text(source.name),
            if (homepage != null) _Link(url: homepage),
            if (sourceUrl != null) ...[
              const SizedBox(height: 8),
              Text('Product page', style: theme.textTheme.labelMedium),
              _Link(url: sourceUrl),
            ],
            if (recordId != null) ...[
              const SizedBox(height: 8),
              Text('Record ID', style: theme.textTheme.labelMedium),
              SelectableText(recordId, style: const TextStyle(fontFamily: 'monospace')),
            ],
            if (synced != null) ...[
              const SizedBox(height: 8),
              Text('Last synced $synced', style: theme.textTheme.bodySmall),
            ],
          ],
        ),
      ),
    );
  }
}

/// A URL that opens in the browser when tapped.
class _Link extends StatelessWidget {
  const _Link({required this.url});

  final String url;

  Future<void> _open(BuildContext context) async {
    final uri = Uri.tryParse(url);
    final opened = uri != null &&
        (uri.scheme == 'https' || uri.scheme == 'http') &&
        await launchUrl(uri, mode: LaunchMode.externalApplication);
    if (!opened && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Could not open $url')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final color = Theme.of(context).colorScheme.primary;
    return InkWell(
      onTap: () => _open(context),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Text(
          url,
          style: TextStyle(color: color, decoration: TextDecoration.underline, decorationColor: color),
        ),
      ),
    );
  }
}
