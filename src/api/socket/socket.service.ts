import { Injectable } from "@nestjs/common";
import { ExamGateway } from "./exam.gateway";

@Injectable()
export class SocketService {
  constructor(private gateway: ExamGateway) {}

  sendPrintJobToClient(payload: { html: string }) {
    console.log("📤 Emitting print job to client...");
    this.gateway.server.emit("print-question-paper", payload);
  }
}
