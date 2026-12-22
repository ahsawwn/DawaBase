import 'package:dawabase/features/categories/models/category.dart';
import 'package:dawabase/features/generics/models/generic.dart';
import 'package:dawabase/features/manufacturers/models/manufacturer.dart';
import 'package:flutter_test/flutter_test.dart';

// Shapes copied from the local API (`GET /v1/generics/3`, `/v1/categories`,
// `/v1/manufacturers/4`), including fields the app ignores.
void main() {
  test('GenericDetail parses the API response with its medicines', () {
    final g = GenericDetail.fromJson({
      'id': 3,
      'name': 'Paracetamol',
      'description': null,
      'createdAt': '2026-12-21T20:14:46.337Z',
      'updatedAt': '2026-12-21T20:14:46.337Z',
      'medicines': [
        {'id': 18, 'name': 'Calpol', 'strength': '120 mg/5 ml', 'dosageForm': 'SYRUP', 'verified': false},
        {'id': 17, 'name': 'Panadol', 'strength': '500 mg', 'dosageForm': 'TABLET', 'verified': false},
      ],
    });
    expect(g.name, 'Paracetamol');
    expect(g.description, isNull);
    expect(g.medicines.map((m) => m.name), ['Calpol', 'Panadol']);
    expect(g.medicines.first.dosageForm, 'SYRUP');
    expect(g.medicines.first.verified, isFalse);
  });

  test('Category parses a list item', () {
    final c = Category.fromJson({
      'id': 1,
      'name': 'Analgesic',
      'description': 'Pain relief (NSAIDs and simple analgesics)',
      'createdAt': '2026-12-21T20:14:46.288Z',
      'updatedAt': '2026-12-21T20:40:59.779Z',
    });
    expect(c.description, 'Pain relief (NSAIDs and simple analgesics)');
  });

  test('ManufacturerDetail parses country, website and medicines', () {
    final m = ManufacturerDetail.fromJson({
      'id': 4,
      'name': 'Abbott Laboratories',
      'country': 'Pakistan',
      'website': null,
      'medicines': [
        {'id': 19, 'name': 'Brufen', 'strength': '400 mg', 'dosageForm': 'TABLET', 'verified': false},
      ],
    });
    expect(m.country, 'Pakistan');
    expect(m.website, isNull);
    expect(m.medicines.single.name, 'Brufen');
  });
}
