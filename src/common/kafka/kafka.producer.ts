import { Inject, Injectable } from "@nestjs/common";
import { ClientKafka } from "@nestjs/microservices";

@Injectable()
export class KafkaProducerService {
  constructor(
    @Inject("KAFKA_SERVICE") private readonly clientKafka: ClientKafka
  ) {}

  async onModuleInit() {
    this.clientKafka.subscribeToResponseOf("my-topic");
    await this.clientKafka.connect();
  }

  async produceMessage(topic: string, message: any) {
    console.log("produceMessage", topic, message);
    this.clientKafka.emit(topic, message);
  }
}
