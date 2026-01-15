import { AssignExamCenter } from "./assign-exam-center.entity";
import { CandidateExamApplicationInfo } from "./candidate-exam-application-info";
import { CandidatePersonalDetails } from "./candidate-personal-detail";
import { ExamCategoryRelaxation } from "./exam-category-relaxation";
import { ExamCenter } from "./exam-center.entity";
import { ExamMaintainerMapping } from "./exam-maintainer-mapping.entity";
import { ExamSectionMapping } from "./exam-section-mapping.entity";
import { ExamSectionSubSectionMapping } from "./exam-section-sub-section-mapping.entity";
import { ExamTopicCenterMapping } from "./exam-topic-center-mapping.entity";
import { ExamTopics } from "./exam-topic.entity";
import { ExamSubjectMapping } from "./exam-subject-mapping.entity";
import { ExamSubjectTopicMapping } from "./exam-subject-topic-mapping.entity";
import { MandatoryQuestions } from "./mandatory-questions";
import { OtpModule } from "./otp-module.entity";
import { Otp } from "./otp.entity";
import { Profiles } from "./profiles.entity";
import { ProofUploads } from "./proof-upload";
import { QuestionBank } from "./question-bank.entity";
import { QuestionComprehension } from "./question-comprehension.entity";
import { QuestionType } from "./question-types.entity";
import { StudentCenterMapping } from "./student-center.entity";
import { UserExams } from "./user-exam.entity";
import { UserWalletAddress } from "./user-wallet-address.entity";
import { Permission } from "./permission.entity";
import { RolePermission } from "./role-permission.entity";
import { UserPermissionMapping } from "./user-permission-mapping.entity";
import { Settings } from "./settings.entity";
import { QuestionSets } from "./question-sets.entity";
import { BoardAuditLog } from "./board-audit-log.entity";
import { OmrSheets } from "./omr-sheets.entity";
import { FinalExamQuestion } from "./final-exam.entity";
import { ExamCenterRooms } from "./exam-center-rooms.entity";
import { ContributorQuestionCount } from "./contributor-question-count.entity";

/* eslint-disable prettier/prettier */
export const AllProviders = [
  {
    provide: "PROFILES",
    useValue: Profiles,
  },
  {
    provide: "OTP",
    useValue: Otp,
  },
  {
    provide: "OTP_MODULE",
    useValue: OtpModule,
  },
  {
    provide: "EXAM_TOPICS",
    useValue: ExamTopics,
  },
  {
    provide: "EXAM_MAINTAINER_MAPPING",
    useValue: ExamMaintainerMapping,
  },
  {
    provide: "QUESTION_BANK",
    useValue: QuestionBank,
  },
  {
    provide: "USER_EXAM",
    useValue: UserExams,
  },
  {
    provide: "EXAM_CENTER",
    useValue: ExamCenter,
  },
  {
    provide: "USER_WALLET_ADDRESS",
    useValue: UserWalletAddress,
  },
  {
    provide: "EXAM_TOPIC_CENTER_MAPPING",
    useValue: ExamTopicCenterMapping,
  },
  {
    provide: "CANDIDATE_PERSONAL",
    useValue: CandidatePersonalDetails,
  },
  {
    provide: "CANDIDATE_EXAM_APP",
    useValue: CandidateExamApplicationInfo,
  },
  {
    provide: "EXAM_CATEGORY",
    useValue: ExamCategoryRelaxation,
  },
  {
    provide: "MANDATORY_QUES",
    useValue: MandatoryQuestions,
  },
  {
    provide: "PROOF_UPLOAD",
    useValue: ProofUploads,
  },
  {
    provide: "ASSIGN_CENTER",
    useValue: AssignExamCenter,
  },
  {
    provide: "EXAM_SECTION_SUB_SECTION_MAPPING",
    useValue: ExamSectionSubSectionMapping,
  },
  {
    provide: "EXAM_SECTION_MAPPING",
    useValue: ExamSectionMapping,
  },
  {
    provide: "QUESTION_COMPREHENSION",
    useValue: QuestionComprehension,
  },
  {
    provide: "STUDENT_CENTER_MAPPING",
    useValue: StudentCenterMapping,
  },
  {
    provide: "QUESTION_TYPE",
    useValue: QuestionType,
  },
  {
    provide: "PERMISSION",
    useValue: Permission,
  },
  {
    provide: "ROLE_PERMISSION",
    useValue: RolePermission,
  },
  {
    provide: "USER_PERMISSION_MAPPING",
    useValue: UserPermissionMapping,
  },
  {
    provide: "SETTINGS",
    useValue: Settings,
  },
  {
    provide: "QUESTION_SETS",
    useValue: QuestionSets,
  },
  {
    provide: "CONTRIBUTOR_QUESTION_COUNT",
    useValue: ContributorQuestionCount,
  },
  {
    provide: "BOARD_AUDIT_LOG",
    useValue: BoardAuditLog,
  },
  {
    provide: "OMR_SHEETS",
    useValue: OmrSheets,
  },
  {
    provide: "FINAL_EXAM_QUESTION",
    useValue: FinalExamQuestion,
  },
  {
    provide: "EXAM_CENTER_ROOMS",
    useValue: ExamCenterRooms,
  },
  {
    provide: "EXAM_SUBJECT_MAPPING",
    useValue: ExamSubjectMapping,
  },
  {
    provide: "EXAM_SUBJECT_TOPIC_MAPPING",
    useValue: ExamSubjectTopicMapping,
  },
  {
    provide: "CONTRIBUTOR_QUESTION_COUNT",
    useValue: ContributorQuestionCount,
  },
];
