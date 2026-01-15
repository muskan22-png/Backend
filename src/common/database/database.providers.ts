import { Sequelize } from "sequelize-typescript";
import {
  SEQUELIZE,
  DEVELOPMENT,
  STAGE,
  PRODUCTION,
} from "../../constants/index";
import { databaseConfig } from "./database.config";

import { Profiles } from "../entities/profiles.entity";
import { Otp } from "../entities/otp.entity";
import { OtpModule } from "../entities/otp-module.entity";
import { ExamTopics } from "../entities/exam-topic.entity";
import { QuestionBank } from "../entities/question-bank.entity";
import { ExamMaintainerMapping } from "../entities/exam-maintainer-mapping.entity";
import { UserExams } from "../entities/user-exam.entity";
import { ExamCenter } from "../entities/exam-center.entity";
import { UserWalletAddress } from "../entities/user-wallet-address.entity";
import { ExamTopicCenterMapping } from "../entities/exam-topic-center-mapping.entity";
import { CandidatePersonalDetails } from "../entities/candidate-personal-detail";
import { CandidateExamApplicationInfo } from "../entities/candidate-exam-application-info";
import { ExamCategoryRelaxation } from "../entities/exam-category-relaxation";
import { MandatoryQuestions } from "../entities/mandatory-questions";
import { ProofUploads } from "../entities/proof-upload";
import { AssignExamCenter } from "../entities/assign-exam-center.entity";
import { QuestionType } from "../entities/question-types.entity";
import { QuestionComprehension } from "../entities/question-comprehension.entity";
import { StudentCenterMapping } from "../entities/student-center.entity";
import { ExamSectionMapping } from "../entities/exam-section-mapping.entity";
import { ExamSectionSubSectionMapping } from "../entities/exam-section-sub-section-mapping.entity";
import { Permission } from "../entities/permission.entity";
import { RolePermission } from "../entities/role-permission.entity";
import { UserPermissionMapping } from "../entities/user-permission-mapping.entity";
import { QuestionSets } from "../entities/question-sets.entity";
import { Settings } from "../entities/settings.entity";
import { BoardAuditLog } from "../entities/board-audit-log.entity";
import { OmrSheets } from "../entities/omr-sheets.entity";
import { FinalExamQuestion } from "../entities/final-exam.entity";
import { ExamCenterRooms } from "../entities/exam-center-rooms.entity";
import { ExamSubjectMapping } from "../entities/exam-subject-mapping.entity";
import { ExamSubjectTopicMapping } from "../entities/exam-subject-topic-mapping.entity";
import { ContributorQuestionCount } from "../entities/contributor-question-count.entity";

export const databaseProviders = [
  {
    provide: SEQUELIZE,
    useFactory: async () => {
      let config;
      switch (process.env.NODE_ENV) {
        case DEVELOPMENT:
          config = databaseConfig.dev;
          break;
        case STAGE:
          config = databaseConfig.stage;
          break;
        case PRODUCTION:
          config = databaseConfig.prod;
          break;
        default:
          config = databaseConfig.dev;
      }
      const sequelize = new Sequelize(config);
      sequelize.addModels([
        Profiles,
        Settings,
        Otp,
        OtpModule,
        ExamTopics,
        QuestionBank,
        ExamMaintainerMapping,
        UserExams,
        ExamCenter,
        UserWalletAddress,
        ExamTopicCenterMapping,
        CandidatePersonalDetails,
        CandidateExamApplicationInfo,
        ExamCategoryRelaxation,
        MandatoryQuestions,
        ProofUploads,
        AssignExamCenter,
        QuestionType,
        QuestionComprehension,
        StudentCenterMapping,
        ExamSectionMapping,
        ExamSectionSubSectionMapping,
        Permission,
        RolePermission,
        UserPermissionMapping,
        FinalExamQuestion,
        QuestionSets,
        BoardAuditLog,
        OmrSheets,
        ExamCenterRooms,
        ExamSubjectMapping,
        ExamSubjectTopicMapping,
        ContributorQuestionCount,
      ]);
      // Auto-sync schema in development if enabled via env
      if (process.env.DB_AUTO_SYNC === "true") {
        await sequelize.sync({ alter: true });
      }
      return sequelize;
    },
  },
];
class DatabaseProvidersAlt {
  sequelize;
  constructor() {
    let config;
    switch (process.env.NODE_ENV) {
      case DEVELOPMENT:
        config = databaseConfig.dev;
        break;
      case STAGE:
        config = databaseConfig.stage;
        break;
      case PRODUCTION:
        config = databaseConfig.prod;
        break;
      default:
        config = databaseConfig.dev;
    }
    this.sequelize = new Sequelize(config);
  }
}
export default new DatabaseProvidersAlt();
