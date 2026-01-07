import { Injectable, PipeTransform, BadRequestException } from '@nestjs/common';

@Injectable()
export class IsPositivePipe implements PipeTransform {
  transform(value: number) {
    if (value <= 0) {
      throw new BadRequestException('Value must be positive');
    }
    return value;
  }
}
