# Build a release APK pointed at the live API.
# Usage: .\scripts\build-release.ps1 -ApiUrl https://dawabase-api-77zf.onrender.com
# Run from apps/mobile. Output: build/app/outputs/flutter-apk/app-release.apk
param(
  [Parameter(Mandatory=$true)]
  [string]$ApiUrl
)
flutter build apk --release --dart-define=API_BASE_URL=$ApiUrl
exit $LASTEXITCODE
