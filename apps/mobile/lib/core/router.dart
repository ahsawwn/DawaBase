import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../features/browse/screens/browse_screen.dart';
import '../features/medicines/screens/medicine_detail_screen.dart';
import '../features/medicines/screens/medicine_search_screen.dart';
import 'main_shell.dart';

/// The app's routes.
///
/// Tabs, inside [MainShell] with the bottom navigation bar:
/// - `/` → medicine search
/// - `/browse` → browse hub
///
/// Detail screens, on the root navigator so they cover the bottom bar:
/// - `/medicine/:id` → medicine detail (a non-numeric id redirects to `/`)
final routerProvider = Provider<GoRouter>((ref) {
  final router = GoRouter(
    routes: [
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) =>
            MainShell(navigationShell: navigationShell),
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/',
                builder: (context, state) => const MedicineSearchScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/browse',
                builder: (context, state) => const BrowseScreen(),
              ),
            ],
          ),
        ],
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
