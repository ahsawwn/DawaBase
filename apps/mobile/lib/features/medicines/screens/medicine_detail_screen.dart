import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/design_tokens.dart';
import '../../../shared/formatters.dart';
import '../../../shared/sync_freshness.dart';
import '../../../shared/utils/dosage_form_format.dart';
import '../../../shared/widgets/error_state.dart';
import '../../../shared/widgets/overline.dart';
import '../../../shared/widgets/skeleton_list.dart';
import '../models/medicine.dart';
import '../models/medicine_preview.dart';
import '../widgets/medicine_name_hero.dart';
import '../providers/medicines_providers.dart';

/// Everything known about one medicine, with where the data came from.
class MedicineDetailScreen extends ConsumerWidget {
  const MedicineDetailScreen({super.key, required this.id, this.preview});

  final int id;

  /// What the list card knew, if the screen was opened from one: drawn as
  /// the header while the full record loads.
  final MedicinePreview? preview;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final medicine = ref.watch(medicineDetailProvider(id));
    return Scaffold(
      appBar: AppBar(),
      body: medicine.when(
        loading: () {
          final p = preview;
          if (p == null) return const DetailSkeleton.cards();
          return DetailSkeleton.cards(
            header: _Header(id: p.id, name: p.name, strength: p.strength, dosageForm: p.dosageForm),
          );
        },
        error: (error, _) => ErrorState(
          error: error,
          onRetry: () => ref.invalidate(medicineDetailProvider(id)),
        ),
        data: (m) => _MedicineDetails(medicine: m),
      ),
    );
  }
}

/// The name (the hero's landing spot) and the strength and form pills.
class _Header extends StatelessWidget {
  const _Header({required this.id, required this.name, required this.strength, required this.dosageForm});

  final int id;
  final String name;
  final String strength;
  final String dosageForm;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        MedicineNameHero(id: id, name: name, style: Theme.of(context).textTheme.displaySmall),
        const SizedBox(height: DawaSpacing.md),
        Wrap(
          spacing: DawaSpacing.sm,
          runSpacing: DawaSpacing.sm,
          children: [_Pill(strength), _Pill(humanDosageForm(dosageForm))],
        ),
      ],
    );
  }
}

class _MedicineDetails extends StatelessWidget {
  const _MedicineDetails({required this.medicine});

  final Medicine medicine;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    final m = medicine;
    final source = m.source;
    final price = formatPricePkr(m.pricePkr);
    final description = m.description;
    final category = m.category;

    return ListView(
      padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, 0, DawaSpacing.lg, DawaSpacing.xxxl),
      children: [
        _Header(id: m.id, name: m.name, strength: m.strength, dosageForm: m.dosageForm),
        const SizedBox(height: DawaSpacing.xl),
        if (m.verified == true)
          _StatusBanner.verified(verifiedBy: m.verifiedBy, verifiedOn: formatDate(m.verifiedAt))
        else
          const _StatusBanner.unverified(),
        const SizedBox(height: DawaSpacing.xl),

        // Facts
        _SectionCard(
          children: [
            _InfoRow(
              label: 'Generic',
              value: m.generic.name,
              onTap: () => context.push('/generics/${m.generic.id}'),
            ),
            _InfoRow(
              label: 'Manufacturer',
              value: m.manufacturer.name,
              onTap: () => context.push('/manufacturers/${m.manufacturer.id}'),
            ),
            if (category != null)
              _InfoRow(
                label: 'Category',
                value: category.name,
                onTap: () => context.push('/categories/${category.id}'),
              ),
            if (m.packSize != null) _InfoRow(label: 'Pack size', value: m.packSize!),
            if (price != null) _InfoRow(label: 'Price', value: price),
          ],
        ),

        if (description != null && description.isNotEmpty) ...[
          const SizedBox(height: DawaSpacing.xl),
          _SectionCard(
            title: 'Description',
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, 0, DawaSpacing.lg, DawaSpacing.lg),
                child: Text(description, style: theme.textTheme.bodyMedium),
              ),
            ],
          ),
        ],

        if (source != null) ...[
          const SizedBox(height: DawaSpacing.xl),
          _Provenance(medicine: m, source: source),
        ],

        const SizedBox(height: DawaSpacing.xxl),
        Text(
          [if (source != null) 'Data from ${source.name}', 'github.com/ahsawwn/DawaBase'].join(' \u00B7 '),
          style: theme.textTheme.bodySmall?.copyWith(color: colors.textTertiary),
          textAlign: TextAlign.center,
        ),
      ],
    );
  }
}

/// A rounded label for strength and dosage form.
class _Pill extends StatelessWidget {
  const _Pill(this.label);

  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.md, vertical: 6),
      decoration: BoxDecoration(
        color: DawaColors.of(context).surface2,
        borderRadius: BorderRadius.circular(DawaRadius.pill),
      ),
      child: Text(label, style: Theme.of(context).textTheme.labelLarge),
    );
  }
}

/// A full-width banner: green "Verified by … on …", or an amber notice that
/// no curator has checked the record yet.
class _StatusBanner extends StatelessWidget {
  const _StatusBanner.verified({this.verifiedBy, this.verifiedOn}) : verified = true;

  const _StatusBanner.unverified()
      : verified = false,
        verifiedBy = null,
        verifiedOn = null;

  final bool verified;
  final String? verifiedBy;
  final String? verifiedOn;

  @override
  Widget build(BuildContext context) {
    final colors = DawaColors.of(context);
    final dark = Theme.of(context).brightness == Brightness.dark;
    final color = verified ? colors.success : colors.warning;
    final text = verified
        ? [
            'Verified',
            if (verifiedBy != null) 'by $verifiedBy',
            if (verifiedOn != null) 'on $verifiedOn',
          ].join(' ')
        : 'Not yet verified by a curator. Check the source before relying on it.';
    return Container(
      padding: const EdgeInsets.all(DawaSpacing.md),
      decoration: BoxDecoration(
        // The tint is blended over the card color (not left translucent over
        // the page background), which keeps the text at AA: 4.6:1 light,
        // 5.2:1 dark.
        color: Color.alphaBlend(
          color.withValues(alpha: dark ? 0.18 : 0.08),
          Theme.of(context).colorScheme.surfaceContainer,
        ),
        borderRadius: BorderRadius.circular(DawaRadius.lg),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(verified ? Icons.verified : Icons.info_outline, size: 20, color: color),
          const SizedBox(width: DawaSpacing.sm),
          Expanded(
            child: Text(
              text,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: color, fontWeight: FontWeight.w500),
            ),
          ),
        ],
      ),
    );
  }
}

/// A card grouping rows, with an optional small uppercase header.
class _SectionCard extends StatelessWidget {
  const _SectionCard({this.title, required this.children});

  final String? title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Card(
      clipBehavior: Clip.antiAlias,
      child: Padding(
        padding: EdgeInsets.only(top: title == null ? DawaSpacing.xs : 0, bottom: DawaSpacing.xs),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (title != null) ...[
              Padding(
                padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, DawaSpacing.md, DawaSpacing.lg, DawaSpacing.md),
                child: Overline(title!),
              ),
              const Divider(),
              const SizedBox(height: DawaSpacing.md),
            ],
            ...children,
          ],
        ),
      ),
    );
  }
}

/// A label over its value. Tappable rows (generic, manufacturer, category)
/// show a chevron and open that browse screen.
class _InfoRow extends StatelessWidget {
  const _InfoRow({required this.label, required this.value, this.onTap});

  final String label;
  final String value;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final row = Padding(
      padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.lg, vertical: DawaSpacing.md),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Overline(label),
                const SizedBox(height: 2),
                Text(value, style: theme.textTheme.bodyMedium),
              ],
            ),
          ),
          if (onTap != null) Icon(Icons.chevron_right, color: DawaColors.of(context).textTertiary),
        ],
      ),
    );
    if (onTap == null) return row;
    void tap() {
      HapticFeedback.selectionClick();
      onTap!();
    }

    return Semantics(
      container: true,
      button: true,
      label: '$label: $value',
      hint: 'Opens the ${label.toLowerCase()}',
      onTap: tap,
      excludeSemantics: true,
      child: InkWell(onTap: tap, child: row),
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
    final freshness = syncFreshness(medicine.lastSyncedAt);

    Widget field(String label, Widget value) => Padding(
          padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, 0, DawaSpacing.lg, DawaSpacing.md),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [Overline(label), const SizedBox(height: 2), value],
          ),
        );

    return _SectionCard(
      title: 'Provenance',
      children: [
        field(
          'Source',
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(source.name, style: theme.textTheme.bodyMedium),
              if (homepage != null) _Link(url: homepage),
            ],
          ),
        ),
        if (sourceUrl != null) field('Product page', _Link(url: sourceUrl)),
        if (recordId != null)
          field('Record ID', SelectableText(recordId, style: theme.textTheme.bodyMedium?.copyWith(fontFamily: 'monospace'))),
        if (synced != null)
          field(
            'Last synced',
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(synced, style: theme.textTheme.bodyMedium),
                if (freshness != null) ...[
                  const SizedBox(height: DawaSpacing.xs),
                  _FreshnessBadge(freshness),
                ],
              ],
            ),
          ),
      ],
    );
  }
}

/// A small pill under "Last synced": neutral when recent, amber when stale.
class _FreshnessBadge extends StatelessWidget {
  const _FreshnessBadge(this.freshness);

  final SyncFreshness freshness;

  @override
  Widget build(BuildContext context) {
    final colors = DawaColors.of(context);
    final dark = Theme.of(context).brightness == Brightness.dark;
    final color = freshness.stale ? colors.warning : colors.success;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.md, vertical: DawaSpacing.xs),
      decoration: BoxDecoration(
        // Blended over the card color like the status banner, to keep AA contrast.
        color: Color.alphaBlend(
          color.withValues(alpha: dark ? 0.18 : 0.08),
          Theme.of(context).colorScheme.surfaceContainer,
        ),
        borderRadius: BorderRadius.circular(DawaRadius.pill),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(freshness.stale ? Icons.history : Icons.sync, size: 16, color: color),
          const SizedBox(width: DawaSpacing.xs),
          Flexible(
            child: Text(
              freshness.label,
              style: Theme.of(context).textTheme.labelMedium?.copyWith(color: color, fontWeight: FontWeight.w500),
            ),
          ),
        ],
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
    return Semantics(
      link: true,
      label: url,
      onTap: () => _open(context),
      excludeSemantics: true,
      child: InkWell(
        onTap: () => _open(context),
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: DawaSpacing.xs),
          child: Text(
            url,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: color,
                  decoration: TextDecoration.underline,
                  decorationColor: color,
                ),
          ),
        ),
      ),
    );
  }
}
