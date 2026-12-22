import 'package:dawabase/features/prescriptions/models/prescription.dart';
import 'package:dawabase/features/prescriptions/models/prescription_comment.dart';
import 'package:dawabase/features/prescriptions/models/prescription_detail.dart';
import 'package:dawabase/features/prescriptions/models/prescription_status.dart';
import 'package:dawabase/features/prescriptions/models/prescription_transcription.dart';
import 'package:dawabase/features/prescriptions/models/transcription_confidence.dart';
import 'package:flutter_test/flutter_test.dart';

const disclaimer =
    'Community reading only. NOT medical advice. Confirm with your doctor or pharmacist before acting on this.';

// Shapes copied from the local API's responses (Phase 9, Step 4).
final reading = <String, dynamic>{
  'id': 1,
  'text': 'Tab Panadol 500mg 1+0+1 x 5 days; Syp Calpol 5ml TDS',
  'confidence': 'HIGH',
  'voteCount': 1,
  'verifiedBy': 'community',
  'verifiedAt': '2026-12-22T11:14:56.013Z',
  'medicines': [
    {'id': 17, 'name': 'Panadol', 'strength': '500 mg', 'dosageForm': 'TABLET', 'verified': false},
  ],
  'isMine': false,
  'createdAt': '2026-12-22T11:14:55.429Z',
};

void main() {
  test('parses the detail, with the verified reading and the disclaimer', () {
    final detail = PrescriptionDetail.fromJson({
      'id': 1,
      'status': 'VERIFIED',
      'city': 'Karachi',
      'notes': 'test upload',
      'disclaimer': disclaimer,
      'imageWidth': 1200,
      'imageHeight': 1600,
      'imageSizeBytes': 29772,
      'verifiedTranscription': reading,
      'transcriptions': [reading],
      'transcriptionCount': 2,
      'commentsCount': 0,
      'isMine': false,
      'createdAt': '2026-12-22T11:06:29.149Z',
      'updatedAt': '2026-12-22T11:14:56.026Z',
    });
    expect(detail.status, PrescriptionStatus.verified);
    expect(detail.disclaimer, disclaimer);
    expect(detail.verifiedTranscription!.confidence, TranscriptionConfidence.high);
    expect(detail.verifiedTranscription!.isVerified, isTrue);
    expect(detail.verifiedTranscription!.medicines.single.name, 'Panadol');
    expect(detail.transcriptionCount, 2);
  });

  test('parses a readings-list item with this device vote', () {
    final t = PrescriptionTranscription.fromJson({...reading, 'verifiedBy': null, 'verifiedAt': null, 'hasMyVote': true, 'myVote': -1});
    expect(t.hasMyVote, isTrue);
    expect(t.myVote, -1);
    expect(t.isVerified, isFalse);
  });

  test('parses the feed and maps an unknown status to unknown', () {
    final page = PaginatedPrescriptions.fromJson({
      'items': [
        {
          'id': 2,
          'status': 'SOMETHING_NEW',
          'city': null,
          'notes': null,
          'imageWidth': 800,
          'imageHeight': 600,
          'transcriptionCount': 0,
          'hasVerifiedReading': false,
          'createdAt': '2026-12-22T11:06:45.052Z',
        },
      ],
      'total': 1,
      'limit': 50,
      'offset': 0,
      'hasMore': false,
      'disclaimer': disclaimer,
    });
    expect(page.items.single.status, PrescriptionStatus.unknown);
    expect(page.disclaimer, disclaimer);
  });

  test('parses a comment, which carries isMine and no device id', () {
    final c = PrescriptionComment.fromJson({
      'id': 1,
      'text': 'I think the second line says after meals.',
      'isMine': true,
      'createdAt': '2026-12-22T11:21:22.235Z',
    });
    expect(c.isMine, isTrue);
  });

  test('status and confidence use the API spelling', () {
    expect(PrescriptionStatus.pending.apiValue, 'PENDING');
    expect(TranscriptionConfidence.medium.apiValue, 'MEDIUM');
    expect(TranscriptionConfidence.low.label, 'Low');
  });
}
