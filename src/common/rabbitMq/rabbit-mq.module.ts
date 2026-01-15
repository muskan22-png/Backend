import { Global, Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { EMAIL_QUEUE } from "../../constants/index";
import { RabbitMqService } from "./rabbit-mq.service";
import config from "../config";
@Global()
@Module({
  imports: [
    ClientsModule.register([
      {
        name: EMAIL_QUEUE,
        transport: Transport.RMQ,
        options: {
          urls: [config.RABBITMQ_URL],
          queue: "emailQueue",
          queueOptions: {
            durable: true,
          },
          noAck: true,
          // prefetchCount: 1,
        },
      },
    ]),
  ],
  controllers: [],
  exports: [RabbitMqService],
  providers: [RabbitMqService],
})
export class RabbitMqModule {}
