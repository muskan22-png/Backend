import { ConfigModule, ConfigService } from '@nestjs/config';
import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './common/database/database.module';
import { AuthModule } from './api/auth/auth.module';
import { JwtStrategy } from './common/jwt/jwt.strategy';
import { APP_GUARD } from '@nestjs/core';
import { UserThrottlerGuard } from './common/jwt/Guards/user-throttler.guard';
import { UserModule } from './api/user/user.module';
import { RabbitMqModule } from './common/rabbitMq/rabbit-mq.module';
import { RedisModules } from './common/redis/redis.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
      

    }),
    ThrottlerModule.forRoot([
      {
        ttl: 1000, // 1 seconds
        limit: 10, // hits
      },
    ]),
    DatabaseModule,
    AuthModule,
    UserModule,
    RabbitMqModule,
    RedisModules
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
export class AppModule {}
