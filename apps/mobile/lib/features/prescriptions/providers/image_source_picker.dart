import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';

/// Where a photo comes from.
enum PhotoSource { camera, gallery }

/// Thrown when the user has turned off camera or photo access for the app.
class PhotoAccessDenied implements Exception {
  const PhotoAccessDenied(this.source);

  final PhotoSource source;

  String get message => source == PhotoSource.camera
      ? 'Camera access is off for DawaBase. Enable camera permission in Settings to take a photo.'
      : 'Photo access is off for DawaBase. Enable photo permission in Settings to choose a photo.';
}

/// Picks a photo and returns its file path, or null if the user cancelled.
/// Throws [PhotoAccessDenied] when access is turned off.
typedef PhotoPicker = Future<String?> Function(PhotoSource source);

/// The app's photo picker; tests override it with a fake.
final photoPickerProvider = Provider<PhotoPicker>((ref) => pickWithImagePicker);

/// Picks with image_picker. Large photos come back at most 2000 px a side,
/// re-encoded as JPEG, well under the API's 5 MB limit; the API then shrinks
/// them to 1600 px and strips their metadata.
Future<String?> pickWithImagePicker(PhotoSource source) async {
  try {
    final file = await ImagePicker().pickImage(
      source: source == PhotoSource.camera ? ImageSource.camera : ImageSource.gallery,
      maxWidth: 2000,
      maxHeight: 2000,
      imageQuality: 85,
    );
    return file?.path;
  } on PlatformException catch (e) {
    if (e.code == 'camera_access_denied' || e.code == 'photo_access_denied') {
      throw PhotoAccessDenied(source);
    }
    rethrow;
  }
}
