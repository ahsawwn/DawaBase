import 'package:freezed_annotation/freezed_annotation.dart';

part 'prescription_comment.freezed.dart';
part 'prescription_comment.g.dart';

/// A comment on a prescription. The API never sends who wrote it, only
/// whether this install did ([isMine]).
@freezed
abstract class PrescriptionComment with _$PrescriptionComment {
  const factory PrescriptionComment({
    required int id,
    required String text,
    @Default(false) bool isMine,
    required DateTime createdAt,
  }) = _PrescriptionComment;

  factory PrescriptionComment.fromJson(Map<String, dynamic> json) =>
      _$PrescriptionCommentFromJson(json);
}
