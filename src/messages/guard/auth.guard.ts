/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { HttpService } from '@nestjs/axios';
import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { CHAT_USER } from 'src/config';
import { MessageLogger } from 'src/Logger';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly log: MessageLogger;
  private readonly fileName = 'AuthGuard';
  private readonly TOKEN_VALID = 'Token is valid';

  constructor(private readonly httpService: HttpService) {
    this.log = MessageLogger.getLogger();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      this.log.logMessage(
        this.fileName,
        'AuthGuard canActivate called to verify JWT token',
      );
      const request = context.switchToHttp().getRequest();
      const token = request.headers['authorization'];

      if (!token) {
        throw new UnauthorizedException('JWT token is required.');
      }

      const { data } = await firstValueFrom(
        this.httpService.get(CHAT_USER.verifyUser, {
          headers: {
            Authorization: token,
          },
        }),
      );

      if (data?.m !== this.TOKEN_VALID) {
        throw new UnauthorizedException('Invalid token');
      }

      request.headers['username'] = data.q;
      this.log.logMessage(this.fileName, 'token verified');
      return true;
    } catch (error) {
      this.log.logError(this.fileName, error);
      if (error?.code === 401 || error instanceof UnauthorizedException) {
        throw new UnauthorizedException(error?.message);
      }
      throw new InternalServerErrorException(error?.message);
    }
  }
}
