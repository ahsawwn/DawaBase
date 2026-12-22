import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import 'disclaimer_banner.dart';
import 'prescription_image.dart';

/// The prescription photo full screen, to pinch and pan. The disclaimer
/// stays on screen.
class PrescriptionImageViewer extends StatelessWidget {
  const PrescriptionImageViewer({super.key, required this.url, required this.disclaimer});

  final String url;
  final String disclaimer;

  static Future<void> open(BuildContext context, {required String url, required String disclaimer}) =>
      Navigator.of(context, rootNavigator: true).push(
        MaterialPageRoute<void>(
          fullscreenDialog: true,
          builder: (_) => PrescriptionImageViewer(url: url, disclaimer: disclaimer),
        ),
      );

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Prescription photo')),
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: Semantics(
                label: 'Prescription photo. Pinch to zoom.',
                image: true,
                child: InteractiveViewer(
                  key: const Key('image-viewer'),
                  maxScale: 6,
                  child: Center(child: PrescriptionImage(url: url, fit: BoxFit.contain)),
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(DawaSpacing.lg),
              child: DisclaimerBanner(text: disclaimer),
            ),
          ],
        ),
      ),
    );
  }
}
