import { Controller, Get, Post, Param, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { ContentService } from './content.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('content')
@UseGuards(JwtAuthGuard)
export class ContentController {
  constructor(private contentService: ContentService) {}

  @Get('deliver')
  deliver(@Request() req: any) {
    return this.contentService.deliver(req.user.id);
  }

  @Get('deliver/:userId')
  deliverForUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.contentService.deliver(userId);
  }

  @Post('click/:deliveryId')
  recordClick(@Param('deliveryId', ParseIntPipe) deliveryId: number, @Request() req: any) {
    return this.contentService.recordClick(deliveryId, req.user.id);
  }

  @Post('convert/:deliveryId')
  recordConversion(@Param('deliveryId', ParseIntPipe) deliveryId: number, @Request() req: any) {
    return this.contentService.recordConversion(deliveryId, req.user.id);
  }

  @Get('deliveries/:userId')
  getDeliveries(@Param('userId', ParseIntPipe) userId: number) {
    return this.contentService.getDeliveries(userId);
  }
}
