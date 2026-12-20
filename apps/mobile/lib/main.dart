// This Flutter SDK deprecates package:flutter/material.dart in favor of
// material_ui (deprecated after v3.47.0-0.0.pre); flutter analyze fails
// with deprecated_member_use otherwise. See docs/decisions/0002-material-ui.md.
import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

void main() {
  runApp(const ProviderScope(child: DawaBaseApp()));
}

class DawaBaseApp extends StatelessWidget {
  const DawaBaseApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'DawaBase',
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.teal),
      ),
      home: const HomeScreen(),
    );
  }
}

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: Center(
        child: Text('DawaBase — coming soon'),
      ),
    );
  }
}
