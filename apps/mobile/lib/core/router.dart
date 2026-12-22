import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../features/browse/screens/browse_screen.dart';
import '../features/categories/screens/categories_list_screen.dart';
import '../features/categories/screens/category_detail_screen.dart';
import '../features/generics/screens/generic_detail_screen.dart';
import '../features/generics/screens/generics_list_screen.dart';
import '../features/manufacturers/screens/manufacturer_detail_screen.dart';
import '../features/manufacturers/screens/manufacturers_list_screen.dart';
import '../features/medicines/models/medicine_preview.dart';
import '../features/medicines/screens/medicine_detail_screen.dart';
import '../features/medicines/screens/medicine_search_screen.dart';
import '../features/prescriptions/screens/add_transcription_screen.dart';
import '../features/prescriptions/screens/prescription_detail_screen.dart';
import '../features/prescriptions/screens/prescriptions_feed_screen.dart';
import '../features/prescriptions/screens/upload_prescription_screen.dart';
import 'main_shell.dart';

/// The app's routes.
///
/// Tabs, inside [MainShell] with the bottom navigation bar:
/// - `/` → medicine search
/// - `/browse` → browse hub
/// - `/prescriptions` → community prescription feed
///
/// Detail screens, on the root navigator so they cover the bottom bar:
/// - `/medicine/:id` → medicine detail
/// - `/generics` → generic list; `/generics/:id` → generic detail
/// - `/categories` → category list; `/categories/:id` → category detail
/// - `/manufacturers` → manufacturer list; `/manufacturers/:id` → manufacturer detail
/// - `/prescriptions/upload` → upload a prescription photo
/// - `/prescriptions/:id` → prescription detail
/// - `/prescriptions/:id/transcribe` → add a reading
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
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/prescriptions',
                builder: (context, state) => const PrescriptionsFeedScreen(),
              ),
            ],
          ),
        ],
      ),
      GoRoute(
        path: '/medicine/:id',
        redirect: (context, state) => _id(state) == null ? '/' : null,
        pageBuilder: (context, state) {
          final id = _id(state)!;
          final extra = state.extra;
          return _page(
            state,
            MedicineDetailScreen(
              id: id,
              preview: extra is MedicinePreview && extra.id == id ? extra : null,
            ),
          );
        },
      ),
      // Before any `/prescriptions/:id` route, which would take "upload" as an id.
      GoRoute(
        path: '/prescriptions/upload',
        pageBuilder: (context, state) =>
            _page(state, const UploadPrescriptionScreen()),
      ),
      GoRoute(
        path: '/prescriptions/:id',
        redirect: (context, state) =>
            _id(state) == null ? '/prescriptions' : null,
        pageBuilder: (context, state) =>
            _page(state, PrescriptionDetailScreen(id: _id(state)!)),
      ),
      GoRoute(
        path: '/prescriptions/:id/transcribe',
        redirect: (context, state) =>
            _id(state) == null ? '/prescriptions' : null,
        pageBuilder: (context, state) =>
            _page(state, AddTranscriptionScreen(prescriptionId: _id(state)!)),
      ),
      GoRoute(
        path: '/generics',
        pageBuilder: (context, state) =>
            _page(state, const GenericsListScreen()),
      ),
      GoRoute(
        path: '/generics/:id',
        redirect: (context, state) => _id(state) == null ? '/generics' : null,
        pageBuilder: (context, state) =>
            _page(state, GenericDetailScreen(id: _id(state)!)),
      ),
      GoRoute(
        path: '/categories',
        pageBuilder: (context, state) =>
            _page(state, const CategoriesListScreen()),
      ),
      GoRoute(
        path: '/categories/:id',
        redirect: (context, state) => _id(state) == null ? '/categories' : null,
        pageBuilder: (context, state) =>
            _page(state, CategoryDetailScreen(id: _id(state)!)),
      ),
      GoRoute(
        path: '/manufacturers',
        pageBuilder: (context, state) =>
            _page(state, const ManufacturersListScreen()),
      ),
      GoRoute(
        path: '/manufacturers/:id',
        redirect: (context, state) =>
            _id(state) == null ? '/manufacturers' : null,
        pageBuilder: (context, state) =>
            _page(state, ManufacturerDetailScreen(id: _id(state)!)),
      ),
    ],
  );
  ref.onDispose(router.dispose);
  return router;
});

/// A detail screen as a [MaterialPage], so it animates in with the theme's
/// page transition and can carry heroes.
///
/// go_router only builds animated pages when it finds Flutter's own
/// `MaterialApp` above the router. The app uses material_ui's `MaterialApp`
/// (ADR-0002), which it doesn't recognise, so without this every route fell
/// back to a `NoTransitionPage` that appears instantly.
Page<void> _page(GoRouterState state, Widget child) =>
    MaterialPage<void>(key: state.pageKey, name: state.name, child: child);

/// The numeric `:id` path parameter, or null when it isn't a number.
int? _id(GoRouterState state) => int.tryParse(state.pathParameters['id'] ?? '');
