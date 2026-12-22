import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../medicines/providers/medicines_providers.dart';
import '../models/generic.dart';
import '../repository/generics_repository.dart';

final genericsRepositoryProvider = Provider<GenericsRepository>(
  (ref) => GenericsRepository(ref.watch(dioProvider)),
);

/// All generics.
final genericsListProvider = FutureProvider<List<Generic>>(
  (ref) => ref.watch(genericsRepositoryProvider).list(),
);

/// One generic, with its medicines, by id.
final genericDetailProvider = FutureProvider.family<GenericDetail, int>(
  (ref, id) => ref.watch(genericsRepositoryProvider).getById(id),
);
