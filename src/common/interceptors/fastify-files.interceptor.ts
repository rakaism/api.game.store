import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { FastifyRequest } from 'fastify';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FastifyFilesInterceptor implements NestInterceptor {
  constructor(
    private readonly fieldName: string = 'images',
    private readonly maxCount: number = 10,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<FastifyRequest>();

    // Check if request is multipart
    if (!request.isMultipart()) {
      return next.handle();
    }

    const uploadedFiles: Express.Multer.File[] = [];
    const formData: any = {};

    try {
      // Get all parts (fields + files)
      const parts = request.parts();

      for await (const part of parts) {
        if (part.type === 'file') {
          // Handle file
          if (part.fieldname === this.fieldName) {
            // Create uploads directory if not exists
            const uploadDir = path.join(process.cwd(), 'storage', 'products');
            if (!fs.existsSync(uploadDir)) {
              fs.mkdirSync(uploadDir, { recursive: true });
            }

            // Generate unique filename
            const ext = path.extname(part.filename);
            const filename = `${uuidv4()}${ext}`;
            const filepath = path.join(uploadDir, filename);

            // Save file to disk
            const buffer = await part.toBuffer();
            fs.writeFileSync(filepath, buffer);

            // Create Multer-like file object
            uploadedFiles.push({
              fieldname: part.fieldname,
              originalname: part.filename,
              encoding: part.encoding,
              mimetype: part.mimetype,
              size: buffer.length,
              filename: filename,
              path: filepath,
              buffer: buffer,
            } as Express.Multer.File);
          }
        } else {
          // Handle regular field
          formData[part.fieldname] = (part as any).value;
        }
      }

      // Parse numeric fields
      if (formData.price) formData.price = parseFloat(formData.price);
      if (formData.categoryId)
        formData.categoryId = parseInt(formData.categoryId);
      if (formData.primary) formData.primary = parseInt(formData.primary);

      // Attach files and body to request
      (request as any).files = uploadedFiles;
      (request as any).body = formData;

      return next.handle();
    } catch (error) {
      throw new BadRequestException('File upload failed: ' + error.message);
    }
  }
}
