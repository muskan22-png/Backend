import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Request } from "express";
import { PermissionService } from "./permission.service";
import { PERMISSIONS_KEY, PermissionOptions } from "./permission.decorator";

import { PERMISSION } from "../../constants/message.constant";

/**
 * Guard to check if the authenticated user has the required permissions
 * This guard reads the user role from request.user (set by JWT strategies)
 * and checks against the RolePermission table in the database
 */
@Injectable()
export class PermissionGuard implements CanActivate {
  private readonly logger = new Logger(PermissionGuard.name);

  constructor(
    private readonly permissionService: PermissionService,
    private readonly reflector: Reflector
  ) {}

  /**
   * Check if the user has required permissions to access the route
   * @param context - Execution context containing request information
   * @returns Promise<boolean> - True if user has permission, throws exception otherwise
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const permissionOptions: PermissionOptions | undefined =
        this.reflector.getAllAndOverride<PermissionOptions>(PERMISSIONS_KEY, [
          context.getHandler(),
          context.getClass(),
        ]);

      if (!permissionOptions) return true;

      const request = context.switchToHttp().getRequest<Request>();
      const user = request.user;

      if (!user?.id) {
        throw new UnauthorizedException(PERMISSION.PERMISSION_REQUIRED);
      }

      const userId = user.id;

      // OR condition — at least one permission
      if (permissionOptions.permissions?.length) {
        const permissionCodes = permissionOptions.permissions.map(
          (p) => p as string
        );

        const hasPermission = await this.permissionService.userHasAnyPermission(
          userId,
          permissionCodes
        );

        if (!hasPermission) {
          const permission = await this.permissionService.getPermissionByCode(
            permissionCodes[0]
          );
          const errorMessage =
            permissionOptions.errorMessage ||
            (permission
              ? PERMISSION.INSUFFICIENT_PERMISSIONS(
                  permission.action,
                  permission.resource
                )
              : PERMISSION.ACCESS_DENIED);

          throw new ForbiddenException(errorMessage);
        }
      }

      // AND condition — must have all
      if (permissionOptions.requireAll?.length) {
        const permissionCodes = permissionOptions.requireAll.map(
          (p) => p as string
        );

        const hasAll = await this.permissionService.userHasAllPermissions(
          userId,
          permissionCodes
        );

        if (!hasAll) {
          const permission = await this.permissionService.getPermissionByCode(
            permissionCodes[0]
          );
          const errorMessage =
            permissionOptions.errorMessage ||
            (permission
              ? PERMISSION.INSUFFICIENT_PERMISSIONS(
                  permission.action,
                  permission.resource
                )
              : PERMISSION.ACCESS_DENIED);

          throw new ForbiddenException(errorMessage);
        }
      }

      return true;
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }

      this.logger.error("Error in permission guard:", error);
      throw new ForbiddenException(PERMISSION.PERMISSION_CHECK_FAILED);
    }
  }
}
