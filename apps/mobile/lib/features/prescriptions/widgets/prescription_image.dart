import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';

/// A prescription photo from the API, with a placeholder while it loads and
/// "Image unavailable" if it can't be fetched (offline, or since removed).
class PrescriptionImage extends StatelessWidget {
  const PrescriptionImage({
    super.key,
    required this.url,
    this.fit = BoxFit.cover,
    this.width,
    this.height,
    this.compact = false,
  });

  final String url;
  final BoxFit fit;
  final double? width;
  final double? height;

  /// A thumbnail: the placeholder shows only an icon, no words.
  final bool compact;

  @override
  Widget build(BuildContext context) {
    return Image.network(
      url,
      width: width,
      height: height,
      fit: fit,
      // A screen reader gets the surrounding card's or screen's label.
      excludeFromSemantics: true,
      loadingBuilder: (context, child, progress) =>
          progress == null ? child : _Placeholder(width: width, height: height, compact: compact, loading: true),
      errorBuilder: (context, error, stack) =>
          _Placeholder(width: width, height: height, compact: compact, loading: false),
    );
  }
}

class _Placeholder extends StatelessWidget {
  const _Placeholder({this.width, this.height, required this.compact, required this.loading});

  final double? width;
  final double? height;
  final bool compact;
  final bool loading;

  @override
  Widget build(BuildContext context) {
    final colors = DawaColors.of(context);
    final icon = Icon(
      loading ? Icons.image_outlined : Icons.broken_image_outlined,
      size: compact ? 24 : 40,
      color: colors.textTertiary,
    );
    return Container(
      width: width,
      height: height,
      color: colors.surface2,
      alignment: Alignment.center,
      child: compact || loading
          ? icon
          : Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                icon,
                const SizedBox(height: DawaSpacing.sm),
                Text(
                  'Image unavailable',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(color: colors.textSecondary),
                ),
              ],
            ),
    );
  }
}
