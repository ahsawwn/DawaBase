import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../medicines/providers/medicines_providers.dart';
import '../models/manufacturer.dart';
import '../repository/manufacturers_repository.dart';

final manufacturersRepositoryProvider = Provider<ManufacturersRepository>(
  (ref) => ManufacturersRepository(ref.watch(dioProvider)),
);

/// All manufacturers.
final manufacturersListProvider = FutureProvider<List<Manufacturer>>(
  (ref) => ref.watch(manufacturersRepositoryProvider).list(),
);

/// One manufacturer, with its medicines, by id.
final manufacturerDetailProvider = FutureProvider.family<ManufacturerDetail, int>(
  (ref, id) => ref.watch(manufacturersRepositoryProvider).getById(id),
);
