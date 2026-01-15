import { SetMetadata } from "@nestjs/common";
import { Permission as PermissionEnum } from "../../constants/permissions.constant";

/**
 * Metadata key for storing permission requirements
 */
export const PERMISSIONS_KEY = "permissions";

/**
 * Options for permission checking
 */
export interface PermissionOptions {
  /**
   * Array of permission codes required (OR logic - user needs at least one)
   */
  permissions?: PermissionEnum[];

  /**
   * Array of permission codes that must all be present (AND logic)
   */
  requireAll?: PermissionEnum[];

  /**
   * Custom error message to display if permission is denied
   */
  errorMessage?: string;
}

/**
 * Decorator to specify required permissions for a route
 * Usage:
 * @RequirePermissions({ permissions: [Permission.EXAM_CREATE, Permission.EXAM_SCHEDULE] }) // OR logic
 * @RequirePermissions({ requireAll: [Permission.EXAM_CREATE, Permission.EXAM_READ] }) // AND logic
 * @RequirePermissions({ permissions: [Permission.EXAM_CREATE], errorMessage: "Custom error message" })
 */
export const RequirePermissions = (options: PermissionOptions) => {
  return SetMetadata(PERMISSIONS_KEY, options);
};
