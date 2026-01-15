/* eslint-disable prettier/prettier */
import {
  IsEmail,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPhoneNumber,
  IsString,
  Length,
  Matches,
  Min,
  Max
} from "class-validator";
import { EMAIL_REGEX } from "../../../common/util/utility";
import {
  OTP_MODULE_TYPES,
  otpModuleEnumsForVerify,
} from "../../../constants/enums";

export class OtpDto {
  @IsNotEmpty()
  @Length(4, 200, { message: "email must be at most 200 characters long" })
  @Matches(EMAIL_REGEX, { message: "Invalid email format" })
  @IsEmail()
  readonly email: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(otpModuleEnumsForVerify, { message: "This type is not allowed." })
  readonly type: string;

  @IsNotEmpty()
  @IsString()
  @Matches(/^\d{6}$/, {
    message: "Invalid otp.",
  })
  readonly otp: string;
}

export class ResendOtpDto {
  @IsNotEmpty()
  @Length(4, 200, { message: "email must be at most 200 characters long" })
  @Matches(EMAIL_REGEX, { message: "Invalid email format" })
  @IsEmail()
  readonly email: string;

  @IsNotEmpty()
  @IsString()
  @IsEnum(OTP_MODULE_TYPES, { message: "Type must be a valid Enum" })
  readonly type: string;

  // @IsString()
  // @IsPhoneNumber(null) // Validates if the contact number is a valid phone number
  // mobileNumber: string;

  @IsOptional()
  @Length(4, 200, { message: "email must be at most 200 characters long" })
  @Matches(EMAIL_REGEX, { message: "Invalid email format" })
  @IsEmail()
  readonly oldEmail: string;
}

export class PaginationDto {
  @IsNotEmpty()
  @IsNumber({}, { message: 'Limit must be a number' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: 'Limit must be at most 100' })
  limit: number;

  @IsNotEmpty()
  @IsNumber({}, { message: 'Limit must be a number' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: 'Limit must be at most 100' })
  @IsNumber()
  page: number;
}