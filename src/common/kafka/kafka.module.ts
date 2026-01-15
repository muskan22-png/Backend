import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { Partitioners } from "kafkajs";
import { KafkaAdminService } from "./kafka.admin";
import { KafkaConsumerService } from "./kafka.consumer";
import { KafkaProducerService } from "./kafka.producer";

@Module({
  imports: [
    ConfigModule,
    ClientsModule.registerAsync([
      {
        name: "KAFKA_SERVICE",
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: async (configService: ConfigService) => ({
          transport: Transport.KAFKA,
          options: {
            client: {
              clientId: configService.get<string>("KAFKA_CLIENT_ID"),
              brokers: configService.get<string>("KAFKA_BROKER").split(","),
            },
            consumer: {
              groupId: configService.get<string>("KAFKA_GROUP_ID"),
            },
            producer: {
              createPartitioner: Partitioners.LegacyPartitioner, // Use legacy partitioner
            },
          },
        }),
      },
    ]),
  ],
  controllers: [KafkaConsumerService],
  providers: [KafkaConsumerService, KafkaProducerService, KafkaAdminService],
  exports: [ClientsModule, KafkaProducerService, KafkaAdminService],
})
export class KafkaModule {}
