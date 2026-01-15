import { Module } from "@nestjs/common";
import { AllProviders } from "../../common/entities/entity.provider";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";

@Module({
    imports: [],
    controllers: [UserController],
    providers: [UserService, ...AllProviders],
    exports: [UserService],
})
export class UserModule { } 