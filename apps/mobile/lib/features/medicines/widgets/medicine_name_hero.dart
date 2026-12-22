import 'package:material_ui/material_ui.dart';

/// A medicine's name that flies between a [MedicineCard] and the detail
/// header when one opens the other.
///
/// The two ends use different text styles (titleLarge on the card,
/// displaySmall on the detail screen), so the flight lerps between them
/// instead of jumping. With reduce-motion on, the flight is turned off.
class MedicineNameHero extends StatelessWidget {
  const MedicineNameHero({
    super.key,
    required this.id,
    required this.name,
    required this.style,
    this.maxLines,
  });

  final int id;
  final String name;
  final TextStyle? style;

  /// Lines before the name is cut off with an ellipsis; null wraps freely.
  final int? maxLines;

  static Object tagFor(int id) => 'medicine-hero-$id';

  @override
  Widget build(BuildContext context) {
    return HeroMode(
      enabled: !MediaQuery.disableAnimationsOf(context),
      child: Hero(
        tag: tagFor(id),
        flightShuttleBuilder: _shuttle,
        child: _NameText(name: name, style: style, maxLines: maxLines),
      ),
    );
  }

  static Widget _shuttle(
    BuildContext flightContext,
    Animation<double> animation,
    HeroFlightDirection direction,
    BuildContext fromHeroContext,
    BuildContext toHeroContext,
  ) {
    final from = (fromHeroContext.widget as Hero).child as _NameText;
    final to = (toHeroContext.widget as Hero).child as _NameText;
    return AnimatedBuilder(
      animation: animation,
      builder: (context, _) {
        // On a pop the route animation runs 1 → 0, so flip it to keep
        // progress running from the "from" hero to the "to" hero.
        final t = direction == HeroFlightDirection.push ? animation.value : 1 - animation.value;
        return Material(
          type: MaterialType.transparency,
          child: Align(
            alignment: Alignment.topLeft,
            child: Text(
              to.name,
              softWrap: true,
              overflow: TextOverflow.clip,
              style: TextStyle.lerp(from.style, to.style, t),
            ),
          ),
        );
      },
    );
  }
}

class _NameText extends StatelessWidget {
  const _NameText({required this.name, required this.style, this.maxLines});

  final String name;
  final TextStyle? style;
  final int? maxLines;

  @override
  Widget build(BuildContext context) => Text(
        name,
        maxLines: maxLines,
        overflow: maxLines == null ? null : TextOverflow.ellipsis,
        style: style,
      );
}
