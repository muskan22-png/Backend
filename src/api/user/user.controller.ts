import { Controller, Get, Response, UseGuards, Param } from "@nestjs/common";
import { UserService } from "./user.service";
import { Response as ExpressResponse } from "express";
import {
  failResponse,
  successResponse,
} from "../../common/util/response.handler";
import { BoardAuthGuard } from "../../common/jwt/Guards/BoardAuthGuard";
import { UserAppliedExamDto } from "./dto/user.dto";

@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  // get the user list who applied for the exam
  @Get("applied/:examId/:limit/:page")
  //   @UseGuards(BoardAuthGuard)
  async getUsersByExamId(
    @Param() params: UserAppliedExamDto,
    @Response() response: ExpressResponse
  ) {
    try {
      const data = { ...params };
      const result = await this.userService.getUsersByExamId(data);
      if (result.error) throw result;
      return successResponse(result.message, result.data, response);
    } catch (error) {
      return failResponse(true, error.message, response);
    }
  }
}
