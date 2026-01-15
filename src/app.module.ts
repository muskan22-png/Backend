/* eslint-disable prettier/prettier */
import { ExamBoardModule } from "./api/exam-board/exam-board.module";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MiddlewareConsumer, Module } from "@nestjs/common";
import { RabbitMqModule } from "./common/rabbitMq/rabbit-mq.module";
import { RedisModules } from "./common/redis/redis.module";
import {
  DecryptMethodMiddleware,
  EscapeXssMiddleware,
} from "./common/middleware/common.middleware";
import { ThrottlerModule } from "@nestjs/throttler";
import { DatabaseModule } from "./common/database/database.module";
import { MaintainerModule } from "./api/Maintainer/maintainer.module";
import { AuthModule } from "./api/auth/auth.module";
import { JwtStrategy } from "./common/jwt/jwt.strategy";
import { APP_GUARD } from "@nestjs/core";
import { UserThrottlerGuard } from "./common/jwt/Guards/user-throttler.guard";
import { S3Module } from "./api/s3/s3.module";
import { UserModule } from "./api/user/user.module";

import { CenterModule } from "./api/center/center.module";
import { ContributorModule } from "./api/contributor/contributor.module";
import { BlockchainModule } from "./api/blockchain/blockchain.module";
import { SocketModule } from "./api/socket/socket.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ".env",
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 1000, // 1 seconds
        limit: 10, // hits
      },
    ]),
    // ScheduleModule.forRoot(),
    DatabaseModule,
    RedisModules,
    RabbitMqModule,
    // KafkaModule,
    MaintainerModule,
    ExamBoardModule,
    AuthModule,
    S3Module,
    UserModule,
    CenterModule,
    ContributorModule,
    BlockchainModule,
    // SocketModule
  ],
  providers: [
    JwtStrategy,
    {
      provide: APP_GUARD,
      useClass: UserThrottlerGuard, // Custom throttling based on user || ip
    },

    ConfigService,
  ],
  controllers: [],
})
export class AppModule {
  // apply middleware to throughout the app
  // configure(consumer: MiddlewareConsumer) {
  //   consumer.apply(DecryptMethodMiddleware, EscapeXssMiddleware).forRoutes("*");
  // }
}
