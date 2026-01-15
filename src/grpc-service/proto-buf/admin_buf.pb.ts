export interface AdminService {
  findAdminOne(request: any);
  findAdminMany(request: any);
  createMaintainer(request: any);
}
export const ADMIN_GRPC_SERVICE = "AdminService";
export const ADMIN_GRPC_PACKAGE = "admin";
