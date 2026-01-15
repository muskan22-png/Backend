import { IsUUID } from "class-validator";
import { PaginationDto } from "src/api/auth/dto/create-auth.dto";

export class UserAppliedExamDto extends PaginationDto {
  @IsUUID()
  examId: string;
}
