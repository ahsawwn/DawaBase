/// Base URL of the DawaBase API, set at build time with
/// `--dart-define=API_BASE_URL=...`.
///
/// Defaults by target:
/// - Android emulator → http://10.0.2.2:3000 (the emulator's alias for the
///   host machine's localhost)
/// - iOS simulator → http://localhost:3000
/// - Physical device → `http://<laptop-LAN-IP>:3000` (same Wi-Fi as the laptop)
/// - Production → https://dawabase-api-77zf.onrender.com
const String apiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://10.0.2.2:3000',
);
