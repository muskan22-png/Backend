import { Column, DataType, HasMany, Model, Table } from "sequelize-typescript";
import { StatusEnum } from "../../constants/enums";
import { RolePermission } from "./role-permission.entity";

/**
 * Permission entity - stores all available permissions/actions in the system
 */
@Table({
  tableName: "permissions",
  timestamps: true,
  underscored: true,
})
export class Permission extends Model<Permission> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
    allowNull: false,
  })
  id: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    unique: true,
    comment: "Unique permission code (e.g., EXAM:CREATE)",
  })
  code: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: "Human-readable permission name",
  })
  name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: "Description of what this permission allows",
  })
  description: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    comment: "Resource category (e.g., EXAM, QUESTION, CENTER)",
  })
  resource: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    comment: "Action type (e.g., CREATE, READ, UPDATE, DELETE)",
  })
  action: string;

  @Column({
    type: DataType.ENUM(...Object.values(StatusEnum)),
    allowNull: false,
    defaultValue: StatusEnum.ACTIVE,
    comment: "Permission status",
  })
  status: StatusEnum;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "Display order for UI sorting",
  })
  displayOrder: number;

  @HasMany(() => RolePermission)
  rolePermissions: RolePermission[];
}
