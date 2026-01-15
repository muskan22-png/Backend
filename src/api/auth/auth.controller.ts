import {
  Controller,
  Post,
  Body,
  Response,
  Get,
  UseGuards,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { OtpDto, ResendOtpDto } from "./dto/create-auth.dto";
import {
  failResponse,
  successResponse,
} from "../../common/util/response.handler";
import { Response as IResponse } from "express";
import { ApiOperation } from "@nestjs/swagger";
import { GetUser } from "src/common/jwt/jwt.decorator";
import { Profiles } from "src/common/entities/profiles.entity";
import { CompositeAuthGuard } from "src/common/jwt/Guards/compositeAuthGuard";
import { CenterAuthGuard } from "src/common/jwt/Guards/center-auth.guard";
import { USER_NOT_FOUND } from "../../constants/message.constant";
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * verify otp
   * @param data {email,otp,type}
   */
  @Post("verify_otp")
  async verifyOtp(@Body() data: OtpDto, @Response() response: IResponse) {
    try {
      const res = await this.authService.verifyOtp(data);
      if (res?.error) throw res;

      return successResponse(res?.message, res?.data, response);
    } catch (err) {
      return failResponse(true, err?.message, response);
    }
  }

  /**
   * resend otp
   * @param data {email,type}
   */
  @Post("resend_otp")
  async resendOtp(@Body() data: ResendOtpDto, @Response() response: any) {
    try {
      const res = await this.authService.resendOtp(data, data.type);
      if (res?.error) {
        throw res;
      }
      return successResponse(res?.message, res?.data, response);
    } catch (err) {
      return failResponse(true, err?.message, response);
    }
  }

  @Get("/health")
  @ApiOperation({ summary: "Check service health" })
  async health(@Response() response: any) {
    try {
      return successResponse("service working", null, response);
    } catch (error) {
      return failResponse(true, error?.message, response);
    }
  }

  /**
   * @param user {id}
   */
  @Post("logout")
  @UseGuards(CompositeAuthGuard)
  async logout(@GetUser() user: Profiles, @Response() response: any) {
    try {
      const res = await this.authService.logout(user);
      if (res?.error) {
        throw res;
      }

      return successResponse(res?.message, {}, response);
    } catch (err) {
      return failResponse(true, err?.message, response);
    }
  }
  @Get("secret")
  @UseGuards(CompositeAuthGuard)
  async getSecret(@GetUser() user: Profiles, @Response() response: any) {
    try {
      const userId = user?.id;
      const res = await this.authService.getSecret(userId);
      if (res?.error) {
        throw res;
      }
      return successResponse(res?.message, res?.data, response);
    } catch (error) {
      return failResponse(true, error?.message, response);
    }
  }

  @Get("secret2")
  @UseGuards(CompositeAuthGuard)
  @ApiOperation({
    summary: "Get secret2 of the logged-in user from userWalletAddress",
  })
  async getUserSecret2(
    @GetUser() user: Profiles,
    @Response() response: IResponse
  ) {
    try {
      const userId = user?.id;

      if (!userId) {
        return failResponse(true, USER_NOT_FOUND, response);
      }

      const result = await this.authService.getUserSecret2(userId);

      if (result?.error) {
        return failResponse(true, result.message, response);
      }

      return successResponse(result.message, result.data, response);
    } catch (error: any) {
      console.error("❌ Error in getUserSecret2:", error);
      return failResponse(
        true,
        error?.message || "Failed to retrieve secret2",
        response
      );
    }
  }
}
