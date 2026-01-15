import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { OtpModule } from "./otp-module.entity";
import { Profiles } from "./profiles.entity";

@Table({
  tableName: "otps",
  timestamps: true,
  underscored: true,
})
export class Otp extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    allowNull: false,
    primaryKey: true,
  })
  id: string;

  @Column({
    allowNull: false,
    field: "profile_id",
  })
  profileId: string;

  @Column({
    allowNull: false,
  })
  otp: string;

  @ForeignKey(() => OtpModule)
  @Column({
    allowNull: false,
    field: "otp_module_id",
  })
  otpModuleId: string;


  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
    field: "otp_retry_count",
  })
  otpRetryCount: number;

  @Column({
    type: DataType.DATE,
    field: "created_at",
    defaultValue: new Date(),
  })
  createdAt: string;

  @Column({
    type: DataType.DATE,
    field: "updated_at",
    defaultValue: new Date(),
  })
  updatedAt: string;
  @BelongsTo(() => OtpModule, {
    foreignKey: "otp_module_id",
    as: "otpModule",
  })
  OtpModule: OtpModule;

  @BelongsTo(() => Profiles, {
    foreignKey: "profile_id",
    as: "profiles",
  })
  maintainer: Profiles;
}
