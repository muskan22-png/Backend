import { Module } from "@nestjs/common";
import { SocketService } from "./socket.service";
import { SocketController } from "./socket.controller";
import { ExamGateway } from "./exam.gateway";
import { Socket } from "dgram";

@Module({
  controllers: [SocketController],
  providers: [SocketService, ExamGateway],
  exports: [SocketService],
})
export class SocketModule {}
