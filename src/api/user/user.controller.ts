import { Controller, Get, Response, UseGuards, Param } from "@nestjs/common";
import { UserService } from "./user.service";
import { Response as ExpressResponse } from "express";
import {
  failResponse,
  successResponse,
} from "../../common/util/response.handler";
import { BoardAuthGuard } from "../../common/jwt/Guards/BoardAuthGuard";


@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  // get the user list who applied for the exam
 
}
