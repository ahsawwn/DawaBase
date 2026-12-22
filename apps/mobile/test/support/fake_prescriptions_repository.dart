import 'package:dawabase/features/generics/models/medicine_summary.dart';
import 'package:dawabase/features/prescriptions/models/prescription.dart';
import 'package:dawabase/features/prescriptions/models/prescription_comment.dart';
import 'package:dawabase/features/prescriptions/models/prescription_detail.dart';
import 'package:dawabase/features/prescriptions/models/prescription_status.dart';
import 'package:dawabase/features/prescriptions/models/prescription_transcription.dart';
import 'package:dawabase/features/prescriptions/models/transcription_confidence.dart';
import 'package:dawabase/features/prescriptions/repository/prescriptions_repository.dart';
import 'package:dio/dio.dart';

const fakeDisclaimer =
    'Community reading only. NOT medical advice. Confirm with your doctor or pharmacist before acting on this.';

/// A [PrescriptionsRepository] that answers from callbacks and records what
/// it was asked, instead of using the network.
class FakePrescriptionsRepository extends PrescriptionsRepository {
  FakePrescriptionsRepository({
    this.onList,
    this.onDetail,
    this.onTranscriptions,
    this.onComments,
    this.onUpload,
  }) : super(Dio());

  Future<PaginatedPrescriptions> Function(PrescriptionStatus? status)? onList;
  Future<PrescriptionDetail> Function(int id)? onDetail;
  Future<List<PrescriptionTranscription>> Function(int id)? onTranscriptions;
  Future<List<PrescriptionComment>> Function(int id)? onComments;
  Future<CreatedPrescription> Function(String path, String? city, String? notes)? onUpload;

  int listCalls = 0;
  int detailCalls = 0;
  final listStatuses = <PrescriptionStatus?>[];
  final uploads = <({String path, String? city, String? notes})>[];
  final votes = <({int transcriptionId, int vote})>[];
  final verified = <int>[];
  final deleted = <int>[];
  final reports = <({int id, String reason})>[];
  final addedComments = <({int id, String text})>[];
  final created = <({int id, String text, TranscriptionConfidence confidence, List<int> medicineIds})>[];

  @override
  Future<PaginatedPrescriptions> list({PrescriptionStatus? status, String? city, int limit = 20, int offset = 0}) {
    listCalls++;
    listStatuses.add(status);
    return onList!(status);
  }

  @override
  Future<PrescriptionDetail> detail(int id) {
    detailCalls++;
    return onDetail!(id);
  }

  @override
  Future<List<PrescriptionTranscription>> transcriptions(int id, {String sort = 'top'}) =>
      onTranscriptions?.call(id) ?? Future.value(const []);

  @override
  Future<List<PrescriptionComment>> comments(int id) => onComments?.call(id) ?? Future.value(const []);

  @override
  Future<CreatedPrescription> upload(String imagePath, {String? city, String? notes}) {
    uploads.add((path: imagePath, city: city, notes: notes));
    return onUpload!(imagePath, city, notes);
  }

  @override
  Future<VoteResult> vote(int transcriptionId, int vote) async {
    votes.add((transcriptionId: transcriptionId, vote: vote));
    return VoteResult(transcriptionId: transcriptionId, voteCount: vote, myVote: vote);
  }

  @override
  Future<PrescriptionTranscription> verify(int transcriptionId) async {
    verified.add(transcriptionId);
    return fakeReading(id: transcriptionId, verifiedAt: DateTime.utc(2026, 12, 22));
  }

  @override
  Future<void> delete(int id) async => deleted.add(id);

  @override
  Future<void> report(int id, String reason) async => reports.add((id: id, reason: reason));

  @override
  Future<PrescriptionComment> addComment(int id, String text) async {
    addedComments.add((id: id, text: text));
    return PrescriptionComment(id: 99, text: text, isMine: true, createdAt: DateTime.now());
  }

  @override
  Future<PrescriptionTranscription> createTranscription(
    int id, {
    required String text,
    required TranscriptionConfidence confidence,
    List<int> medicineIds = const [],
  }) async {
    created.add((id: id, text: text, confidence: confidence, medicineIds: medicineIds));
    return fakeReading(text: text, confidence: confidence, isMine: true);
  }

  // A real-looking URL: flutter_test answers every HTTP request with 400, so
  // images fall back to their "unavailable" placeholder.
  @override
  String imageUrl(int id) => 'http://localhost/v1/prescriptions/$id/image';
}

Prescription fakePrescription({
  int id = 1,
  int transcriptionCount = 0,
  bool hasVerifiedReading = false,
  String? city = 'Karachi',
  DateTime? createdAt,
}) =>
    Prescription(
      id: id,
      status: hasVerifiedReading ? PrescriptionStatus.verified : PrescriptionStatus.pending,
      city: city,
      imageWidth: 1200,
      imageHeight: 1600,
      transcriptionCount: transcriptionCount,
      hasVerifiedReading: hasVerifiedReading,
      createdAt: createdAt ?? DateTime.now().subtract(const Duration(hours: 3)),
    );

PaginatedPrescriptions feedOf(List<Prescription> items) => PaginatedPrescriptions(
      items: items,
      total: items.length,
      limit: 50,
      offset: 0,
      hasMore: false,
      disclaimer: fakeDisclaimer,
    );

PrescriptionTranscription fakeReading({
  int id = 1,
  String text = 'Tab Panadol 500mg 1+0+1 x 5 days',
  TranscriptionConfidence confidence = TranscriptionConfidence.high,
  int voteCount = 0,
  DateTime? verifiedAt,
  bool isMine = false,
  int? myVote,
  List<MedicineSummary> medicines = const [],
}) =>
    PrescriptionTranscription(
      id: id,
      text: text,
      confidence: confidence,
      voteCount: voteCount,
      verifiedBy: verifiedAt == null ? null : 'community',
      verifiedAt: verifiedAt,
      medicines: medicines,
      isMine: isMine,
      hasMyVote: myVote != null,
      myVote: myVote,
      createdAt: DateTime.utc(2026, 12, 22, 9),
    );

PrescriptionDetail fakeDetail({
  int id = 1,
  PrescriptionTranscription? verified,
  List<PrescriptionTranscription> transcriptions = const [],
  int? transcriptionCount,
  int commentsCount = 0,
  bool isMine = false,
}) =>
    PrescriptionDetail(
      id: id,
      status: verified == null ? PrescriptionStatus.pending : PrescriptionStatus.verified,
      city: 'Karachi',
      notes: 'Second line is hard to read',
      disclaimer: fakeDisclaimer,
      imageWidth: 1200,
      imageHeight: 1600,
      imageSizeBytes: 29772,
      verifiedTranscription: verified,
      transcriptions: transcriptions,
      transcriptionCount: transcriptionCount ?? transcriptions.length,
      commentsCount: commentsCount,
      isMine: isMine,
      createdAt: DateTime.now().subtract(const Duration(hours: 2)),
      updatedAt: DateTime.now(),
    );
