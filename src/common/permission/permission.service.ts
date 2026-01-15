import { Inject, Injectable, Logger } from "@nestjs/common";
import { Op } from "sequelize";
import { Permission } from "../entities/permission.entity";
import { RolePermission } from "../entities/role-permission.entity";
import { ROLE, StatusEnum } from "../../constants/enums";
import { UserPermissionMapping } from "../entities/user-permission-mapping.entity";

/**
 * Service for checking user permissions based on role and database permissions
 */
@Injectable()
export class PermissionService {
  private readonly logger = new Logger(PermissionService.name);

  constructor(
    @Inject("PERMISSION") private readonly permissionRepo: typeof Permission,
    @Inject("ROLE_PERMISSION")
    private readonly rolePermissionRepo: typeof RolePermission,
    @Inject("USER_PERMISSION_MAPPING")
    private readonly userPermissionRepo: typeof UserPermissionMapping
  ) {}

  /**
   * Check if a role has a specific permission
   * @param role - The user's role
   * @param permissionCode - The permission code to check (e.g., 'EXAM:CREATE')
   * @returns Promise<boolean> - True if the role has the permission, false otherwise
   */
  async hasPermission(role: ROLE, permissionCode: string): Promise<boolean> {
    try {
      // Find the permission by code
      const permission = await this.permissionRepo.findOne({
        where: {
          code: permissionCode,
          status: StatusEnum.ACTIVE,
        },
      });

      if (!permission) {
        this.logger.warn(`Permission not found: ${permissionCode}`);
        return false;
      }

      // Check if the role has this permission
      const rolePermission = await this.rolePermissionRepo.findOne({
        where: {
          role,
          permissionId: permission.id,
          status: StatusEnum.ACTIVE,
        },
        include: [
          {
            model: Permission,
            as: "permission",
            where: {
              status: StatusEnum.ACTIVE,
            },
            required: true,
          },
        ],
      });

      return !!rolePermission;
    } catch (error) {
      this.logger.error(
        `Error checking permission ${permissionCode} for role ${role}:`,
        error
      );
      return false;
    }
  }

  /**
   * Check if a role has any of the specified permissions (OR logic)
   * @param role - The user's role
   * @param permissionCodes - Array of permission codes to check
   * @returns Promise<boolean> - True if the role has at least one permission
   */
  async hasAnyPermission(
    role: ROLE,
    permissionCodes: string[]
  ): Promise<boolean> {
    try {
      if (!permissionCodes || permissionCodes.length === 0) {
        return true; // No specific permission required
      }

      // Find all active permissions with the given codes
      const permissions = await this.permissionRepo.findAll({
        where: {
          code: {
            [Op.in]: permissionCodes,
          },
          status: StatusEnum.ACTIVE,
        },
      });

      if (!permissions || permissions.length === 0) {
        this.logger.warn(
          `No active permissions found for codes: ${permissionCodes.join(", ")}`
        );
        return false;
      }

      const permissionIds = permissions.map((p) => p.id);

      // Check if the role has any of these permissions
      const rolePermission = await this.rolePermissionRepo.findOne({
        where: {
          role,
          permissionId: {
            [Op.in]: permissionIds,
          },
          status: StatusEnum.ACTIVE,
        },
      });

      return !!rolePermission;
    } catch (error) {
      this.logger.error(
        `Error checking any permission for role ${role}:`,
        error
      );
      return false;
    }
  }

  /**
   * Check if a role has all of the specified permissions (AND logic)
   * @param role - The user's role
   * @param permissionCodes - Array of permission codes to check
   * @returns Promise<boolean> - True if the role has all permissions
   */
  async hasAllPermissions(
    role: ROLE,
    permissionCodes: string[]
  ): Promise<boolean> {
    try {
      if (!permissionCodes || permissionCodes.length === 0) {
        return true; // No specific permission required
      }

      // Find all active permissions with the given codes
      const permissions = await this.permissionRepo.findAll({
        where: {
          code: {
            [Op.in]: permissionCodes,
          },
          status: StatusEnum.ACTIVE,
        },
      });

      if (!permissions || permissions.length !== permissionCodes.length) {
        this.logger.warn(
          `Not all permissions found. Expected: ${
            permissionCodes.length
          }, Found: ${permissions?.length || 0}`
        );
        return false;
      }

      const permissionIds = permissions.map((p) => p.id);

      // Check if the role has all of these permissions
      const rolePermissionsCount = await this.rolePermissionRepo.count({
        where: {
          role,
          permissionId: {
            [Op.in]: permissionIds,
          },
          status: StatusEnum.ACTIVE,
        },
      });

      return rolePermissionsCount === permissionCodes.length;
    } catch (error) {
      this.logger.error(
        `Error checking all permissions for role ${role}:`,
        error
      );
      return false;
    }
  }

  /**
   * Get all permissions for a specific role
   * @param role - The user's role
   * @returns Promise<Permission[]> - Array of permissions for the role
   */
  async getRolePermissions(role: ROLE): Promise<Permission[]> {
    try {
      const rolePermissions = await this.rolePermissionRepo.findAll({
        where: {
          role,
          status: StatusEnum.ACTIVE,
        },
        include: [
          {
            model: Permission,
            as: "permission",
            where: {
              status: StatusEnum.ACTIVE,
            },
            required: true,
          },
        ],
      });

      return rolePermissions.map((rp) => rp.permission);
    } catch (error) {
      this.logger.error(`Error fetching permissions for role ${role}:`, error);
      return [];
    }
  }

  /**
   * Get permission details by code
   * @param permissionCode - The permission code
   * @returns Promise<Permission | null> - Permission object or null if not found
   */
  async getPermissionByCode(
    permissionCode: string
  ): Promise<Permission | null> {
    try {
      return await this.permissionRepo.findOne({
        where: {
          code: permissionCode,
          status: StatusEnum.ACTIVE,
        },
      });
    } catch (error) {
      this.logger.error(
        `Error fetching permission by code ${permissionCode}:`,
        error
      );
      return null;
    }
  }

  async userHasAnyPermission(
    userId: string,
    permissionCodes: string[]
  ): Promise<boolean> {
    try {
      if (!permissionCodes || permissionCodes.length === 0) return true;

      const permissions = await this.permissionRepo.findAll({
        where: {
          code: { [Op.in]: permissionCodes },
          status: StatusEnum.ACTIVE,
        },
      });

      if (!permissions.length) return false;

      const permissionIds = permissions.map((p) => p.id);

      const mapping = await this.userPermissionRepo.findOne({
        where: {
          userId,
          permissionId: { [Op.in]: permissionIds },
          status: StatusEnum.ACTIVE,
        },
      });

      console.log("mapping is::::::::", mapping);

      return !!mapping;
    } catch (error) {
      this.logger.error(`Error checking user permissions:`, error);
      return false;
    }
  }

  async userHasAllPermissions(
    userId: string,
    permissionCodes: string[]
  ): Promise<boolean> {
    try {
      if (!permissionCodes || permissionCodes.length === 0) return true;

      const permissions = await this.permissionRepo.findAll({
        where: {
          code: { [Op.in]: permissionCodes },
          status: StatusEnum.ACTIVE,
        },
      });

      if (!permissions.length) return false;

      const permissionIds = permissions.map((p) => p.id);

      const mappings = await this.userPermissionRepo.findAll({
        where: {
          userId,
          permissionId: { [Op.in]: permissionIds },
          status: StatusEnum.ACTIVE,
        },
      });
      console.log("mapping::::::", mappings);

      return mappings.length === permissionIds.length;
    } catch (error) {
      this.logger.error(`Error checking all user permissions:`, error);
      return false;
    }
  }
}
