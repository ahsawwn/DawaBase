import 'package:dawabase/features/medicines/models/medicine.dart';
import 'package:dawabase/features/medicines/models/paginated_medicines.dart';
import 'package:dawabase/features/medicines/repository/medicines_repository.dart';
import 'package:dio/dio.dart';

/// A [MedicinesRepository] that answers from callbacks instead of the network.
class FakeMedicinesRepository extends MedicinesRepository {
  FakeMedicinesRepository({this.onSearch, this.onGetById}) : super(Dio());

  Future<PaginatedMedicines> Function()? onSearch;
  Future<Medicine> Function(int id)? onGetById;
  int searchCalls = 0;

  /// The `dosageForm` of every [search] call, in order.
  final dosageForms = <String?>[];

  @override
  Future<PaginatedMedicines> search({
    String? q,
    int? genericId,
    int? manufacturerId,
    int? categoryId,
    String? dosageForm,
    int limit = 20,
    int offset = 0,
  }) {
    searchCalls++;
    dosageForms.add(dosageForm);
    return onSearch!();
  }

  @override
  Future<Medicine> getById(int id) => onGetById!(id);
}

PaginatedMedicines pageOf(List<Medicine> items, {int? total}) => PaginatedMedicines(
      items: items,
      total: total ?? items.length,
      limit: 20,
      offset: 0,
      hasMore: (total ?? items.length) > items.length,
    );

Medicine fakeMedicine({
  int id = 1,
  String name = 'Panadol',
  String strength = '500 mg',
  String dosageForm = 'TABLET',
  String manufacturer = 'GSK Pakistan',
  bool? verified,
}) =>
    Medicine(
      id: id,
      name: name,
      generic: const GenericRef(id: 1, name: 'Paracetamol'),
      manufacturer: ManufacturerRef(id: 1, name: manufacturer),
      dosageForm: dosageForm,
      strength: strength,
      isActive: true,
      verified: verified,
    );
