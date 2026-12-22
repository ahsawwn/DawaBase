import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../features/browse/screens/browse_screen.dart';
import '../features/categories/screens/categories_list_screen.dart';
import '../features/categories/screens/category_detail_screen.dart';
import '../features/generics/screens/generic_detail_screen.dart';
import '../features/generics/screens/generics_list_screen.dart';
import '../features/manufacturers/screens/manufacturer_detail_screen.dart';
import '../features/manufacturers/screens/manufacturers_list_screen.dart';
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
/// - `/medicine/:id` → medicine detail
/// - `/generics` → generic list; `/generics/:id` → generic detail
/// - `/categories` → category list; `/categories/:id` → category detail
/// - `/manufacturers` → manufacturer list; `/manufacturers/:id` → manufacturer detail
///
/// A non-numeric id in a detail route redirects to that resource's list
/// (or to `/` for medicines).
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
        redirect: (context, state) => _id(state) == null ? '/' : null,
        builder: (context, state) => MedicineDetailScreen(id: _id(state)!),
      ),
      GoRoute(
        path: '/generics',
        builder: (context, state) => const GenericsListScreen(),
      ),
      GoRoute(
        path: '/generics/:id',
        redirect: (context, state) => _id(state) == null ? '/generics' : null,
        builder: (context, state) => GenericDetailScreen(id: _id(state)!),
      ),
      GoRoute(
        path: '/categories',
        builder: (context, state) => const CategoriesListScreen(),
      ),
      GoRoute(
        path: '/categories/:id',
        redirect: (context, state) => _id(state) == null ? '/categories' : null,
        builder: (context, state) => CategoryDetailScreen(id: _id(state)!),
      ),
      GoRoute(
        path: '/manufacturers',
        builder: (context, state) => const ManufacturersListScreen(),
      ),
      GoRoute(
        path: '/manufacturers/:id',
        redirect: (context, state) => _id(state) == null ? '/manufacturers' : null,
        builder: (context, state) => ManufacturerDetailScreen(id: _id(state)!),
      ),
    ],
  );
  ref.onDispose(router.dispose);
  return router;
});

/// The numeric `:id` path parameter, or null when it isn't a number.
int? _id(GoRouterState state) => int.tryParse(state.pathParameters['id'] ?? '');
