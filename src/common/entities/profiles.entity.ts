import {
  Column,
  DataType,
  HasMany,
  HasOne,
  Model,
  Table,
} from "sequelize-typescript";

import { ROLE, StatusEnum } from "../../constants/enums";
import { Otp } from "./otp.entity";
import { ExamTopics } from "./exam-topic.entity";
import { UserWalletAddress } from "./user-wallet-address.entity";
import { UserExams } from "./user-exam.entity";
import { CandidatePersonalDetails } from "./candidate-personal-detail";
import { ProofUploads } from "./proof-upload";

@Table({ tableName: "profiles", timestamps: true, underscored: true })
export class Profiles extends Model<Profiles> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.STRING,
    unique: true,
    allowNull: false,
  })
  email: string;

  @Column({
    type: DataType.STRING(15),
    allowNull: true,
    field: "mobile_number",
  })
  mobileNumber: string;

  @Column({
    type: DataType.TEXT,
  })
  description: string;

  @Column({
    type: DataType.STRING(256),
    allowNull: true,
    field: "private_key",
  })
  privateKey: string;

  @Column({
    type: DataType.ENUM(...Object.values(ROLE)),
    allowNull: false,
  })
  role: ROLE;

  @Column({
    type: DataType.ENUM(...Object.values(StatusEnum)),
    defaultValue: StatusEnum.PENDING,
  })
  status: StatusEnum;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: "aadhar_card_validated",
  })
  aadharCardValidated: boolean;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    defaultValue: null,
  })
  token: string | null;

  @Column({
    type: DataType.STRING(16),
    allowNull: true,
    field: "aadhar_card",
  })
  aadharCard: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  password: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  dob: Date; // New Column for Date of Birth

  @Column({
    type: DataType.STRING(256),
    allowNull: true,
    defaultValue: null,
    field: "profile_picture",
  })
  profilePicture: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  isVerified: boolean;

  @HasMany(() => ExamTopics)
  createdExamTopics: ExamTopics[];

  @HasMany(() => Otp, { foreignKey: "profile_id" })
  otp: Otp[];

  @HasMany(() => ExamTopics)
  examTopics: ExamTopics[];

  @HasOne(() => UserWalletAddress)
  userWalletAddress: UserWalletAddress;

  @HasMany(() => UserExams)
  userExam: UserExams;
  @HasOne(() => CandidatePersonalDetails, { foreignKey: "userId" })
  candidatePersonalDetails: CandidatePersonalDetails;

  @HasOne(() => ProofUploads, { foreignKey: "profileId" })
  proofUpload: ProofUploads;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: "photo_verify",
    comment: "Indicates if the photo is verified (false = No, true = Yes)",
  })
  photoVerify: boolean;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    field: "live_photo",
  })
  livePhoto: string | null;

  @Column({
    allowNull: true,
    type: DataType.INTEGER,
    field: "photo_verify_max_count",
  })
  photoVerifyMaxCount: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    defaultValue: 0,
    field: "photo_verify_retry_count",
    comment: "Number of face verification retry attempts made",
  })
  photoVerifyRetryCount: number;
}
