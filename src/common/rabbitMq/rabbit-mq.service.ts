import { Injectable, Inject } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { EMAIL_QUEUE } from "src/constants";

@Injectable()
export class RabbitMqService {
  constructor(
    @Inject(EMAIL_QUEUE)
    private readonly emailService: ClientProxy
  ) {}
  // testQueue(pattern: string, data: any) {
  //   return this.queue1.send(pattern, data).subscribe();
  // }

  /**
   * create queue with timeout
   * @param pattern
   * @param data
   * @returns
   */
  // public async send(pattern: string, data: any) {
  //   const result = this.queue1.send(pattern, data).pipe(
  //     timeout(DEFAULT_RMQ_TIMEOUT), // Set the timeout in milliseconds
  //     catchError((error) => {
  //       if (error instanceof TimeoutError) {
  //         // Handle timeout error
  //         console.error(TIMEOUT_EXCEEDED(DEFAULT_RMQ_TIMEOUT));
  //       }
  //       throw error;
  //     })
  //   );
  //   return await lastValueFrom(result);
  // }

  public async sendEmail(data: any) {
    return this.emailService.send(EMAIL_QUEUE, data).subscribe();
  }
}
