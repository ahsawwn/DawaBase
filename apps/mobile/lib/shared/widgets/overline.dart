import 'package:material_ui/material_ui.dart';

import '../../core/design_tokens.dart';

/// A small uppercase label over a section or a value: 11sp, tracked out,
/// in the tertiary text color.
class Overline extends StatelessWidget {
  const Overline(this.text, {super.key});

  final String text;

  @override
  Widget build(BuildContext context) => Text(
        text.toUpperCase(),
        style: Theme.of(context).textTheme.labelSmall?.copyWith(color: DawaColors.of(context).textTertiary),
      );
}
