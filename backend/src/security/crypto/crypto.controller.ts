import type { Request, Response } from 'express';
import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Res,
  Req,
  Get,
  UnauthorizedException,
  UseInterceptors,
  Delete,
  Param,
} from '@nestjs/common';

import { CryptoService } from './crypto.service';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('crypto')
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Public()
  @Post('/')
  async health(@Req() req: Request, @Res() res: Response) {
    const data = await this.cryptoService.healthCheck();
    return res.send({
      data,
    });
  }

  @Public()
  @Post('/decrypt')
  async decrypt(@Req() req: Request, @Res() res: Response) {
    console.log(req.body.data);
    const decrypt = await this.cryptoService.decrypt(
      req.body.data.cipherText,
      req.body.data.iv,
      req.body.data.authTag,
    );
    return res.send({
      decrypt,
    });
  }

  @Public()
  @Post('/encrypt')
  async encrypt(@Req() req: Request, @Res() res: Response) {
    const encrypt = await this.cryptoService.encrypt(req.body.data, {
      encryptionAlgorithm: 'chacha20-poly1305',
    });
    return res.send({
      encrypt,
    });
  }
}
