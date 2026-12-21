import 'package:dawabase/features/medicines/models/medicine.dart';
import 'package:dawabase/features/medicines/models/paginated_medicines.dart';
import 'package:flutter_test/flutter_test.dart';

// Shapes copied from the API's toMedicineResponse (apps/api/src/medicines).
Map<String, dynamic> fullMedicine() => {
      'id': 306,
      'name': 'Axesom',
      'generic': {'id': 12, 'name': 'Esomeprazole'},
      'manufacturer': {'id': 7, 'name': 'Highnoon Laboratories', 'country': 'Pakistan'},
      'category': {'id': 3, 'name': 'Gastrointestinal'},
      'dosageForm': 'CAPSULE',
      'strength': '20 mg',
      'packSize': '14 capsules',
      'description': null,
      'pricePkr': '245.50',
      'isActive': true,
      'source': {
        'id': 5,
        'code': 'manufacturer-highnoon',
        'name': 'Highnoon Laboratories',
        'homepageUrl': 'https://highnoon-labs.com/',
      },
      'sourceUrl': 'https://highnoon-labs.com/hi_products/axesom/',
      'sourceRecordId': 'AX-20',
      'verified': true,
      'verifiedAt': '2026-12-22T00:00:00.000Z',
      'verifiedBy': 'ahsan',
      'lastSyncedAt': '2026-12-22T00:00:00.000Z',
    };

// The API leaves out undefined provenance fields and sends null for others.
Map<String, dynamic> minimalMedicine() => {
      'id': 1,
      'name': 'Panadol',
      'generic': {'id': 1, 'name': 'Paracetamol'},
      'manufacturer': {'id': 1, 'name': 'GSK', 'country': null},
      'category': null,
      'dosageForm': 'TABLET',
      'strength': '500 mg',
      'packSize': null,
      'description': null,
      'pricePkr': null,
      'isActive': true,
    };

void main() {
  test('parses a medicine with every field', () {
    final m = Medicine.fromJson(fullMedicine());
    expect(m.name, 'Axesom');
    expect(m.generic.name, 'Esomeprazole');
    expect(m.manufacturer.country, 'Pakistan');
    expect(m.category?.name, 'Gastrointestinal');
    expect(m.pricePkr, '245.50');
    expect(m.source?.code, 'manufacturer-highnoon');
    expect(m.source?.homepageUrl, 'https://highnoon-labs.com/');
    expect(m.sourceRecordId, 'AX-20');
    expect(m.verified, isTrue);
    expect(m.verifiedBy, 'ahsan');
    expect(m.lastSyncedAt, '2026-12-22T00:00:00.000Z');
  });

  test('parses a medicine without category or provenance', () {
    final m = Medicine.fromJson(minimalMedicine());
    expect(m.category, isNull);
    expect(m.manufacturer.country, isNull);
    expect(m.source, isNull);
    expect(m.sourceUrl, isNull);
    expect(m.verified, isNull);
    expect(m.pricePkr, isNull);
  });

  test('parses a page of medicines', () {
    final page = PaginatedMedicines.fromJson({
      'items': [fullMedicine(), minimalMedicine()],
      'total': 49,
      'limit': 2,
      'offset': 0,
      'hasMore': true,
    });
    expect(page.items.map((m) => m.name), ['Axesom', 'Panadol']);
    expect(page.total, 49);
    expect(page.hasMore, isTrue);
  });

  test('has value equality and copyWith', () {
    final a = Medicine.fromJson(minimalMedicine());
    expect(a, Medicine.fromJson(minimalMedicine()));
    expect(a.copyWith(name: 'Other').name, 'Other');
  });
}
