import 'dart:math' as math;

import 'package:flutter_animate/flutter_animate.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/design_tokens.dart';

/// Marks a list whose first screenful fades and slides in, one item after
/// another. Wrap the list in this, and each item in a [StaggeredItem].
///
/// Only items built in the list's first frame animate: items scrolled into
/// view later, or rebuilt after scrolling back, appear as they are. With
/// reduce motion on, nothing animates.
class StaggeredEntrance extends StatefulWidget {
  const StaggeredEntrance({super.key, required this.child});

  final Widget child;

  @override
  State<StaggeredEntrance> createState() => _StaggeredEntranceState();
}

class _StaggeredEntranceState extends State<StaggeredEntrance> {
  bool _firstFrameDone = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _firstFrameDone = true);
  }

  @override
  Widget build(BuildContext context) => _EntranceScope(state: this, child: widget.child);
}

class _EntranceScope extends InheritedWidget {
  const _EntranceScope({required this.state, required super.child});

  final _StaggeredEntranceState state;

  @override
  bool updateShouldNotify(_EntranceScope oldWidget) => false;
}

/// One item of a [StaggeredEntrance] list, at [index] in it.
class StaggeredItem extends StatefulWidget {
  const StaggeredItem({super.key, required this.index, required this.child});

  /// Items after this many appear at once, so a long list never makes the
  /// user wait for its tail.
  static const maxAnimated = 12;

  /// The gap between one item starting and the next.
  static const step = Duration(milliseconds: 40);

  final int index;
  final Widget child;

  @override
  State<StaggeredItem> createState() => _StaggeredItemState();
}

class _StaggeredItemState extends State<StaggeredItem> {
  // Decided once, when the item is first built, so a later rebuild never
  // starts the entrance again.
  bool? _animate;

  bool _shouldAnimate(BuildContext context) {
    final scope = context.getInheritedWidgetOfExactType<_EntranceScope>();
    return scope != null &&
        !scope.state._firstFrameDone &&
        widget.index < StaggeredItem.maxAnimated &&
        !MediaQuery.disableAnimationsOf(context);
  }

  @override
  Widget build(BuildContext context) {
    if (!(_animate ??= _shouldAnimate(context))) return widget.child;
    return widget.child
        .animate(delay: StaggeredItem.step * math.min(widget.index, StaggeredItem.maxAnimated))
        .fadeIn(duration: DawaDuration.medium, curve: Curves.easeOut)
        .slideY(begin: 0.08, end: 0, duration: DawaDuration.medium, curve: Curves.easeOutCubic);
  }
}
