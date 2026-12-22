import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';

/// The theme's filled text field, but with rounded corners instead of pill
/// ends, for fields that grow to several lines: a pill turns into an oval.
/// The fill, hint style and padding still come from the theme.
InputDecoration multilineDecoration(
  BuildContext context, {
  String? hintText,
  String? labelText,
  String? counterText,
}) {
  OutlineInputBorder border([BorderSide side = BorderSide.none]) =>
      OutlineInputBorder(borderRadius: BorderRadius.circular(DawaRadius.lg), borderSide: side);
  return InputDecoration(
    hintText: hintText,
    labelText: labelText,
    counterText: counterText,
    alignLabelWithHint: true,
    border: border(),
    enabledBorder: border(),
    disabledBorder: border(),
    focusedBorder: border(BorderSide(color: Theme.of(context).colorScheme.primary, width: 1.5)),
  );
}
