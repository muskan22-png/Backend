/* eslint-disable prettier/prettier */
export interface MaintainerService {
	createMaintainer(request: any);
	getMaintainerByRole(request: any);
}
export const MAINTAINER_GRPC_SERVICE = "MaintainerService";
export const MAINTAINER_GRPC_PACKAGE = "maintainer";
