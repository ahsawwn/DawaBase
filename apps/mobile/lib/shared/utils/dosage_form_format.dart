/// `TABLET` → `Tablet`. Every API dosage form is one word, so title-casing
/// covers all of them, including any added later.
String humanDosageForm(String dosageForm) {
  if (dosageForm.isEmpty) return dosageForm;
  final lower = dosageForm.toLowerCase().replaceAll('_', ' ');
  return lower[0].toUpperCase() + lower.substring(1);
}
