import { Injectable, Inject } from "@nestjs/common";
import { Profiles } from "../../common/entities/profiles.entity";
import { UserWalletAddress } from "../../common/entities/user-wallet-address.entity";
import { ROLE } from "../../constants/enums";
import { returnError, returnSuccess } from "../../common/util/response.handler";
import { PaginationDto } from "../auth/dto/create-auth.dto";
import { UserExams } from "../../common/entities/user-exam.entity";
import { UserAppliedExamDto } from "./dto/user.dto";
import { CandidatePersonalDetails } from "src/common/entities/candidate-personal-detail";
import { CandidateExamApplicationInfo } from "src/common/entities/candidate-exam-application-info";
import { ExamCategoryRelaxation } from "src/common/entities/exam-category-relaxation";
import { MandatoryQuestions } from "src/common/entities/mandatory-questions";
import { ProofUploads } from "src/common/entities/proof-upload";
import { ExamTopics } from "src/common/entities/exam-topic.entity";

@Injectable()
export class UserService {
  constructor(
    @Inject("PROFILES") private readonly profileRepo: typeof Profiles,
    @Inject("USER_WALLET_ADDRESS")
    private readonly userWalletRepo: typeof UserWalletAddress,
    @Inject("USER_EXAM")
    private readonly userExamsRepo: typeof UserExams,
    @Inject("CANDIDATE_PERSONAL")
    private readonly candidatePersonalRepo: typeof CandidatePersonalDetails,
    @Inject("CANDIDATE_EXAM_APP")
    private readonly candidateExamApplicationInfoRepo: typeof CandidateExamApplicationInfo,
    @Inject("EXAM_CATEGORY")
    private readonly examCategoryRelaxationRepo: typeof ExamCategoryRelaxation,
    @Inject("MANDATORY_QUES")
    private readonly mandatoryQuestionsRepo: typeof MandatoryQuestions,
    @Inject("PROOF_UPLOAD")
    private readonly profileProofRepo: typeof ProofUploads,
    @Inject("EXAM_TOPICS")
    private readonly examTopicRepo: typeof ExamTopics,
    @Inject("USER_EXAM")
    private readonly userExamRepo: typeof UserExams
  ) {}

  async getUsersByExamId(data: UserAppliedExamDto) {
    console.log("🚀 ~ UserService ~ getUsersByExamId ~ data:", data);
    try {
      const { limit, page, examId } = data;

      // Validate limit and page to prevent invalid queries
      if (page <= 0 || limit <= 0) {
        return returnError(true, "Invalid page or limit value");
      }

      const offset = (page - 1) * limit;

      // Fetch users along with their profiles and wallets
      const users = await this.userExamRepo.findAndCountAll({
        where: { examId },
        include: [
          {
            model: this.profileRepo,
            attributes: [
              "name",
              "email",
              "mobileNumber",
              "aadharCard",
              "dob",
              "profilePicture",
              "status",
            ],
            include: [
              {
                model: this.userWalletRepo,
                attributes: ["walletAddress"],
              },
            ],
          },
        ],
      });
      // const users = await this.userExamsRepo.findAndCountAll({
      //   where: { examId },
      //   include: [
      //     {
      //       model: this.profileRepo,
      //       attributes: [
      //         "name",
      //         "email",
      //         "mobileNumber",
      //         "aadharCard",
      //         "dob",
      //         "profilePicture",
      //         "status",
      //       ],
      //       include: [
      //         {
      //           model: this.userWalletRepo,
      //           attributes: ["walletAddress"],
      //         },
      //         {
      //           model: this.candidatePersonalRepo,
      //           attributes: {
      //             exclude: ["id", "userId", "createdAt", "updatedAt"],
      //           },
      //         },
      //         {
      //           model: this.profileProofRepo,
      //           attributes: {
      //             exclude: [
      //               "id",
      //               "profileId",
      //               "examId",
      //               "createdAt",
      //               "updatedAt",
      //             ],
      //           },
      //         },
      //       ],
      //     },
      //     {
      //       // Include CandidateExamApplicationInfo
      //       model: this.candidateExamApplicationInfoRepo,
      //       attributes: ["answer"], // Add any additional attributes you need
      //       include: [
      //         {
      //           model: this.examCategoryRelaxationRepo,
      //           attributes: ["categoryName"], // Include category details
      //         },
      //         {
      //           model: this.mandatoryQuestionsRepo,
      //           attributes: ["questionText", "type"], // Include mandatory question details
      //         },
      //       ],
      //     },
      //     {
      //       // Include Exam Details
      //       model: this.examTopicRepo, // Assuming this is the model for exams
      //       attributes: [
      //         "name",
      //         "description",
      //         "examCode",
      //         "examDate",
      //         "maxMarks",
      //         "passingMarks",
      //         "rollNumberAssignment",
      //       ], // Add necessary attributes
      //     },
      //   ],
      //   attributes: ["rollNumber", "status", "examId", "userId"],
      //   limit,
      //   offset,
      //   distinct: true,
      // });
      let msg = "Users fetched successfully";
      if (users?.count === 0) {
        msg = "No users found for this exam";
      }

      return returnSuccess(false, msg, users);
    } catch (error) {
      console.error("Error fetching users by exam ID:", error);
      return returnError(true, "An unexpected error occurred");
    }
  }
}
