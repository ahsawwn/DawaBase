import 'package:dawabase/shared/utils/dosage_form_format.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('title-cases API dosage forms', () {
    expect(humanDosageForm('TABLET'), 'Tablet');
    expect(humanDosageForm('SUSPENSION'), 'Suspension');
    expect(humanDosageForm('OTHER'), 'Other');
  });

  test('handles underscores and empty input', () {
    expect(humanDosageForm('ORAL_DROPS'), 'Oral drops');
    expect(humanDosageForm(''), '');
  });
}
