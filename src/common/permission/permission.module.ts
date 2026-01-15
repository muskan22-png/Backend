import { Module } from "@nestjs/common";
import { PermissionService } from "./permission.service";
import { PermissionGuard } from "./permission.guard";
import { AllProviders } from "../entities/entity.provider";

/**
 * Module that provides permission checking functionality
 * Exports PermissionService and PermissionGuard for use in other modules
 * Note: Reflector is provided globally by NestJS core, so no need to import it
 */
@Module({
  providers: [...AllProviders, PermissionService, PermissionGuard],
  exports: [PermissionService, PermissionGuard],
})
export class PermissionModule {}
