// SDK 3.50.3 deprecates flutter/material.dart in favor of
// material_ui. Verified against 3.50.3. See ADR-0002
// (docs/decisions/0002-material-ui.md).
import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'core/device_id.dart';
import 'core/router.dart';
import 'core/theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Read once before the first frame, so every request carries it.
  final deviceId = await getOrCreateDeviceId();
  runApp(
    ProviderScope(
      overrides: [deviceIdProvider.overrideWithValue(deviceId)],
      child: const DawaBaseApp(),
    ),
  );
}

class DawaBaseApp extends ConsumerWidget {
  const DawaBaseApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    return MaterialApp.router(
      title: 'DawaBase',
      theme: lightTheme,
      darkTheme: darkTheme,
      themeMode: ThemeMode.system,
      routerConfig: router,
    );
  }
}
