# Permission System

A dynamic role-based permission system that checks user permissions from the database.

## Overview

This permission system allows you to:

- Check if a user's role has specific permissions to access an API endpoint
- Use decorators to specify required permissions on routes
- Get dynamic error messages when permissions are denied
- Support both OR logic (user needs at least one permission) and AND logic (user needs all permissions)

## Components

### 1. PermissionService

Service that interacts with the database to check permissions.

**Methods:**

- `hasPermission(role: ROLE, permissionCode: string)`: Check if role has a specific permission
- `hasAnyPermission(role: ROLE, permissionCodes: string[])`: Check if role has at least one permission (OR logic)
- `hasAllPermissions(role: ROLE, permissionCodes: string[])`: Check if role has all permissions (AND logic)
- `getRolePermissions(role: ROLE)`: Get all permissions for a role
- `getPermissionByCode(permissionCode: string)`: Get permission details by code

### 2. PermissionGuard

Guard that checks permissions before allowing access to a route.

### 3. RequirePermissions Decorator

Decorator to specify required permissions on controller methods.

## Setup

### Step 1: Import PermissionModule

Import `PermissionModule` in your feature module (e.g., `exam-board.module.ts`):

```typescript
import { PermissionModule } from "src/common/permission/permission.module";

@Module({
  imports: [PermissionModule],
  // ... other imports
})
export class ExamBoardModule {}
```

### Step 2: Use the Guard and Decorator

In your controller, use `@UseGuards(PermissionGuard)` and `@RequirePermissions()`:

```typescript
import { UseGuards } from "@nestjs/common";
import { PermissionGuard } from "src/common/permission/permission.guard";
import { RequirePermissions } from "src/common/permission/permission.decorator";
import { Permission } from "src/constants/permissions.constant";
import { BoardAuthGuard } from "src/common/jwt/Guards/BoardAuthGuard";

@Controller("exam_board")
export class ExamBoardController {
  // Example 1: Check single permission (OR logic)
  @Post("schedule")
  @UseGuards(BoardAuthGuard, PermissionGuard) // BoardAuthGuard for authentication, PermissionGuard for authorization
  @RequirePermissions({
    permissions: [Permission.EXAM_SCHEDULE],
  })
  async scheduleExam(@Body() dto: ScheduleExamDto) {
    // User needs EXAM:SCHEDULE permission
  }

  // Example 2: Check multiple permissions (OR logic - user needs at least one)
  @Post("create")
  @UseGuards(BoardAuthGuard, PermissionGuard)
  @RequirePermissions({
    permissions: [Permission.EXAM_CREATE, Permission.EXAM_SCHEDULE],
  })
  async createExam(@Body() dto: CreateExamDto) {
    // User needs either EXAM:CREATE OR EXAM:SCHEDULE permission
  }

  // Example 3: Check multiple permissions (AND logic - user needs all)
  @Post("center/allocate")
  @UseGuards(BoardAuthGuard, PermissionGuard)
  @RequirePermissions({
    requireAll: [Permission.EXAM_READ, Permission.CENTER_ALLOCATE],
  })
  async allocateCenter(@Body() dto: AllocateCenterDto) {
    // User needs BOTH EXAM:READ AND CENTER:ALLOCATE permissions
  }

  // Example 4: Custom error message
  @Delete(":id")
  @UseGuards(BoardAuthGuard, PermissionGuard)
  @RequirePermissions({
    permissions: [Permission.EXAM_DELETE],
    errorMessage: "You are not authorized to delete exams.",
  })
  async deleteExam(@Param("id") id: string) {
    // Custom error message will be shown if permission is denied
  }

  // Example 5: No permission check (public endpoint)
  @Get("public/list")
  async getPublicExams() {
    // No @RequirePermissions decorator means no permission check
  }
}
```

## Important Notes

1. **Authentication Required**: The `PermissionGuard` requires `request.user` to be set (usually by an authentication guard like `BoardAuthGuard`, `CompositeAuthGuard`, etc.). Make sure to apply authentication guards before the `PermissionGuard`.

2. **Guard Order**: Guards are executed in the order they appear in `@UseGuards()`. Always place authentication guards before permission guards:

   ```typescript
   @UseGuards(AuthGuard, PermissionGuard) // ✅ Correct
   @UseGuards(PermissionGuard, AuthGuard) // ❌ Wrong - PermissionGuard will fail
   ```

3. **Permission Codes**: Use the `Permission` enum from `src/constants/permissions.constant.ts` for type safety.

4. **Database Check**: Permissions are checked against the `role_permissions` table in real-time, so make sure your database has the correct role-permission mappings.

## Error Messages

When permission is denied, users will receive a `403 Forbidden` error with a dynamic message:

- Default message: "Access denied. You do not have permission to perform this action."
- Dynamic message: "Insufficient permissions. You need 'RESOURCE:ACTION' permission to access this resource."
- Custom message: If you provide `errorMessage` in the decorator options.

## Permission Structure

Permissions are stored in the database with the format `RESOURCE:ACTION`:

- `EXAM:CREATE` - Create exams
- `EXAM:READ` - View exams
- `EXAM:SCHEDULE` - Schedule exams
- `CENTER:ALLOCATE` - Allocate centers
- etc.

## Example: Complete Controller

```typescript
import { Controller, Post, Get, Delete, Body, UseGuards } from "@nestjs/common";
import { BoardAuthGuard } from "src/common/jwt/Guards/BoardAuthGuard";
import { PermissionGuard } from "src/common/permission/permission.guard";
import { RequirePermissions } from "src/common/permission/permission.decorator";
import { Permission } from "src/constants/permissions.constant";

@Controller("exam")
export class ExamController {
  @Post()
  @UseGuards(BoardAuthGuard, PermissionGuard)
  @RequirePermissions({ permissions: [Permission.EXAM_CREATE] })
  async create(@Body() dto: CreateExamDto) {
    // Only users with EXAM:CREATE permission can access
  }

  @Get()
  @UseGuards(BoardAuthGuard, PermissionGuard)
  @RequirePermissions({ permissions: [Permission.EXAM_READ] })
  async findAll() {
    // Only users with EXAM:READ permission can access
  }

  @Delete(":id")
  @UseGuards(BoardAuthGuard, PermissionGuard)
  @RequirePermissions({
    permissions: [Permission.EXAM_DELETE],
    errorMessage: "You cannot delete exams",
  })
  async delete(@Param("id") id: string) {
    // Custom error message on permission denial
  }
}
```
