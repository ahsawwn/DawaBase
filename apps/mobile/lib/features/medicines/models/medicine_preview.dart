/// What a list card already knows about a medicine, passed to the detail
/// route so its header can be drawn (and the name hero can land) before the
/// full record has loaded.
class MedicinePreview {
  const MedicinePreview({
    required this.id,
    required this.name,
    required this.strength,
    required this.dosageForm,
  });

  final int id;
  final String name;
  final String strength;
  final String dosageForm;
}
