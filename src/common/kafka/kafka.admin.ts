import { Injectable, OnModuleInit } from "@nestjs/common";
import { Kafka } from "kafkajs";
import { KAFKA_TOPICS } from "../../constants";
import CONFIG from "../config";

@Injectable()
export class KafkaAdminService implements OnModuleInit {
  private readonly kafka: Kafka;
  private readonly admin: any;

  private readonly ADDITIONAL_PARTITIONS = 1;
  private readonly MAX_PARTITIONS = 10;

  constructor() {
    this.kafka = new Kafka({
      clientId: CONFIG.KAFKA_CLIENT_ID,
      brokers: [CONFIG.KAFKA_BROKER], // Adjust the broker addresses as necessary
    });

    this.admin = this.kafka.admin();
  }

  async onModuleInit() {
    await this.admin.connect();
    console.log("Kafka admin connected");
    this.adjustPartitions();
  }

  async adjustPartitions() {
    const topicMetadata = await this.admin.fetchTopicMetadata({
      topics: KAFKA_TOPICS,
    });

    for (const topic of topicMetadata.topics) {
      const currentPartitions = topic.partitions.length;

      if (currentPartitions < this.MAX_PARTITIONS) {
        const newPartitionCount =
          currentPartitions + this.ADDITIONAL_PARTITIONS;
        await this.admin.createPartitions({
          topicPartitions: [
            {
              topic: topic.name,
              count: newPartitionCount,
            },
          ],
        });

        console.log(`Partitions increased to: ${newPartitionCount} `);
      }
    }
  }

  async onModuleDestroy() {
    await this.admin.disconnect();
  }
}
