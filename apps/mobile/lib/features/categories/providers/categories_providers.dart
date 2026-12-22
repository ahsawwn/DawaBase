import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../medicines/providers/medicines_providers.dart';
import '../models/category.dart';
import '../repository/categories_repository.dart';

final categoriesRepositoryProvider = Provider<CategoriesRepository>(
  (ref) => CategoriesRepository(ref.watch(dioProvider)),
);

/// All categories.
final categoriesListProvider = FutureProvider<List<Category>>(
  (ref) => ref.watch(categoriesRepositoryProvider).list(),
);

/// One category, with its medicines, by id.
final categoryDetailProvider = FutureProvider.family<CategoryDetail, int>(
  (ref, id) => ref.watch(categoriesRepositoryProvider).getById(id),
);
