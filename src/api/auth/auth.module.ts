import { forwardRef, Module } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";

import { ExamBoardModule } from "../exam-board/exam-board.module";
import { AllProviders } from "../../common/entities/entity.provider";
import { JwtModule } from "@nestjs/jwt";
import CONFIG from "src/common/config";

@Module({
  imports: [
    JwtModule.register({
      secret: CONFIG.JWT_SECRET,
      signOptions: { expiresIn: CONFIG.TOKEN_EXPIRATION },
    }),
    forwardRef(() => ExamBoardModule),
  ],
  controllers: [AuthController],
  providers: [AuthService, ...AllProviders],
  exports: [AuthService],
})
export class AuthModule {}
