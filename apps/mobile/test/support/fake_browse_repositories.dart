import 'package:dawabase/features/categories/models/category.dart';
import 'package:dawabase/features/categories/repository/categories_repository.dart';
import 'package:dawabase/features/generics/models/generic.dart';
import 'package:dawabase/features/generics/models/medicine_summary.dart';
import 'package:dawabase/features/generics/repository/generics_repository.dart';
import 'package:dawabase/features/manufacturers/models/manufacturer.dart';
import 'package:dawabase/features/manufacturers/repository/manufacturers_repository.dart';
import 'package:dio/dio.dart';

/// A [GenericsRepository] that answers from callbacks instead of the network.
class FakeGenericsRepository extends GenericsRepository {
  FakeGenericsRepository({this.onList, this.onGetById}) : super(Dio());

  Future<List<Generic>> Function()? onList;
  Future<GenericDetail> Function(int id)? onGetById;
  int getByIdCalls = 0;

  @override
  Future<List<Generic>> list() => onList!();

  @override
  Future<GenericDetail> getById(int id) {
    getByIdCalls++;
    return onGetById!(id);
  }
}

/// A [CategoriesRepository] that answers from callbacks instead of the network.
class FakeCategoriesRepository extends CategoriesRepository {
  FakeCategoriesRepository({this.onList, this.onGetById}) : super(Dio());

  Future<List<Category>> Function()? onList;
  Future<CategoryDetail> Function(int id)? onGetById;

  @override
  Future<List<Category>> list() => onList!();

  @override
  Future<CategoryDetail> getById(int id) => onGetById!(id);
}

/// A [ManufacturersRepository] that answers from callbacks instead of the
/// network.
class FakeManufacturersRepository extends ManufacturersRepository {
  FakeManufacturersRepository({this.onList, this.onGetById}) : super(Dio());

  Future<List<Manufacturer>> Function()? onList;
  Future<ManufacturerDetail> Function(int id)? onGetById;
  int getByIdCalls = 0;

  @override
  Future<List<Manufacturer>> list() => onList!();

  @override
  Future<ManufacturerDetail> getById(int id) {
    getByIdCalls++;
    return onGetById!(id);
  }
}

MedicineSummary fakeSummary({
  int id = 17,
  String name = 'Panadol',
  String strength = '500 mg',
  String dosageForm = 'TABLET',
  bool? verified = false,
}) =>
    MedicineSummary(
      id: id,
      name: name,
      strength: strength,
      dosageForm: dosageForm,
      verified: verified,
    );
