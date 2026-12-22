import 'package:material_ui/material_ui.dart';

import '../../core/design_tokens.dart';

/// Sweeps one soft highlight across every [SkeletonBox] below it, so a group
/// of placeholders shimmers as a single surface. Only the boxes shimmer; the
/// cards around them stay still.
///
/// The sweep stops (boxes stay static) when the platform asks for reduced
/// motion, or when [enabled] is false.
class Shimmer extends StatefulWidget {
  const Shimmer({super.key, required this.child, this.enabled = true});

  final Widget child;
  final bool enabled;

  /// The nearest animating shimmer, or null.
  static ShimmerState? maybeOf(BuildContext context) => context.findAncestorStateOfType<ShimmerState>();

  @override
  State<Shimmer> createState() => ShimmerState();
}

class ShimmerState extends State<Shimmer> with SingleTickerProviderStateMixin {
  late final AnimationController _controller = AnimationController(
    vsync: this,
    duration: DawaDuration.slow * 3,
  );

  /// Ticks while the shimmer animates.
  Listenable get animation => _controller;

  bool get isAnimating => _controller.isAnimating;

  bool _wantsAnimation(BuildContext context) =>
      widget.enabled && !MediaQuery.disableAnimationsOf(context);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sync();
  }

  @override
  void didUpdateWidget(Shimmer oldWidget) {
    super.didUpdateWidget(oldWidget);
    _sync();
  }

  void _sync() {
    if (_wantsAnimation(context)) {
      if (!_controller.isAnimating) _controller.repeat();
    } else {
      _controller.stop();
    }
  }

  /// The highlight gradient at the current animation value, for a shimmer
  /// area of [bounds].
  Shader shaderFor(Rect bounds, Color base, Color highlight) {
    // Slide the highlight from just off the left edge to just off the right.
    final t = _controller.value * 1.5 - 0.25;
    return LinearGradient(
      begin: Alignment.topLeft,
      end: Alignment.bottomRight,
      colors: [base, highlight, base],
      stops: [(t - 0.2).clamp(0.0, 1.0), t.clamp(0.0, 1.0), (t + 0.2).clamp(0.0, 1.0)],
    ).createShader(bounds);
  }

  /// This shimmer's size and its offset from [descendant]'s top-left.
  Rect? areaRelativeTo(RenderBox descendant) {
    final area = context.findRenderObject();
    if (area is! RenderBox || !area.hasSize || !descendant.hasSize) return null;
    final offset = area.globalToLocal(descendant.localToGlobal(Offset.zero));
    return Rect.fromLTWH(-offset.dx, -offset.dy, area.size.width, area.size.height);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => widget.child;
}

/// A rounded placeholder rectangle. Shimmers when inside a [Shimmer].
class SkeletonBox extends StatelessWidget {
  const SkeletonBox({
    super.key,
    this.width,
    required this.height,
    this.radius = DawaRadius.sm,
  });

  /// Null fills the available width.
  final double? width;
  final double height;
  final double radius;

  @override
  Widget build(BuildContext context) {
    final base = DawaColors.of(context).surface2;
    final box = Container(
      width: width,
      height: height,
      decoration: BoxDecoration(color: base, borderRadius: BorderRadius.circular(radius)),
    );
    final shimmer = Shimmer.maybeOf(context);
    // Read reduce motion here too, not only in the Shimmer: the dependency
    // rebuilds this box when the setting changes, so a sweep stopped mid-way
    // doesn't leave a frozen highlight behind.
    final reduceMotion = MediaQuery.disableAnimationsOf(context);
    if (shimmer == null || !shimmer.isAnimating || reduceMotion) return box;

    final scheme = Theme.of(context).colorScheme;
    final highlight = scheme.brightness == Brightness.dark
        ? scheme.outlineVariant
        : scheme.surfaceContainerLowest;
    return AnimatedBuilder(
      animation: shimmer.animation,
      child: box,
      builder: (context, child) {
        final self = context.findRenderObject();
        final area = self is RenderBox ? shimmer.areaRelativeTo(self) : null;
        if (area == null) return child!;
        return ShaderMask(
          blendMode: BlendMode.srcATop,
          shaderCallback: (_) => shimmer.shaderFor(area, base, highlight),
          child: child,
        );
      },
    );
  }
}
