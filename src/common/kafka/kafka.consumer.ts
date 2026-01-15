import { Controller, Get } from "@nestjs/common";
import {
  Payload,
  Ctx,
  KafkaContext,
  EventPattern,
} from "@nestjs/microservices";
import { KafkaProducerService } from "./kafka.producer";

@Controller()
export class KafkaConsumerService {
  constructor(private readonly kafkaProducerService: KafkaProducerService) {}

  @EventPattern("my-topic")
  async consumeMessage(@Payload() message: any, @Ctx() context: KafkaContext) {
    console.log("in consumer");
    const { offset } = context.getMessage();
    const partition = context.getPartition();
    const topic = context.getTopic();
    const consumer = context.getConsumer();
    await new Promise((resolve) => setTimeout(resolve, 5000));

    console.log(
      `Received message: ${JSON.stringify(
        message
      )} from topic: ${topic}, partition: ${partition}, offset: ${offset}`
    );
    await consumer.commitOffsets([{ topic, partition, offset }]);
  }

  @Get("produce")
  async produceMessage() {
    await this.kafkaProducerService.produceMessage("my-topic", "test");
    return { status: "Message produced successfully" };
  }
}
