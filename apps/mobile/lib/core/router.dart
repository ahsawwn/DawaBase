import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../features/medicines/screens/medicine_detail_screen.dart';
import '../features/medicines/screens/medicine_search_screen.dart';

/// The app's routes:
/// - `/` → medicine search
/// - `/medicine/:id` → medicine detail (a non-numeric id redirects to `/`)
final routerProvider = Provider<GoRouter>((ref) {
  final router = GoRouter(
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => const MedicineSearchScreen(),
      ),
      GoRoute(
        path: '/medicine/:id',
        redirect: (context, state) => _medicineId(state) == null ? '/' : null,
        builder: (context, state) => MedicineDetailScreen(id: _medicineId(state)!),
      ),
    ],
  );
  ref.onDispose(router.dispose);
  return router;
});

int? _medicineId(GoRouterState state) => int.tryParse(state.pathParameters['id'] ?? '');
