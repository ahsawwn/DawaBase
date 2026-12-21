/// `2026-12-22T09:30:00.000Z` → `2026-12-22`, in the device's time zone.
/// Returns null when [iso] is missing or not a date.
String? formatDate(String? iso) {
  if (iso == null) return null;
  final date = DateTime.tryParse(iso)?.toLocal();
  if (date == null) return null;
  String two(int n) => n.toString().padLeft(2, '0');
  return '${date.year}-${two(date.month)}-${two(date.day)}';
}

/// `245.5` → `Rs. 245.50`. The API sends prices as decimal strings; anything
/// that doesn't parse is shown as sent.
String? formatPricePkr(String? price) {
  if (price == null || price.isEmpty) return null;
  final value = double.tryParse(price);
  return 'Rs. ${value == null ? price : value.toStringAsFixed(2)}';
}
