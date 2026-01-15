import { OtpModule } from './otp-module.entity';
import { Otp } from './otp.entity';
import { User } from './user.entity';
import { RefreshToken } from './refresh-token.entity';

export const AllProviders = [
  {
    provide: 'USER_REPOSITORY',
    useValue: User,
  },
  {
    provide: 'OTP_REPOSITORY',
    useValue: Otp,
  },
  {
    provide: 'OTP_MODULE_REPOSITORY',
    useValue: OtpModule,
  },
  {
    provide: 'REFRESH_TOKEN_REPOSITORY',
    useValue: RefreshToken,
  },
];
