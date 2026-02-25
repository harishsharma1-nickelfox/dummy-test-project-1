import {
  Injectable,
  PipeTransform,
  ArgumentMetadata,
  BadRequestException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileTypeValidator, MaxFileSizeValidator, ParseFilePipe, ValidationError } from '@nestjs/common';

@Injectable()
export class FileUploadValidationPipe implements PipeTransform {
  private readonly parseFilePipe: ParseFilePipe;

  constructor(private readonly configService: ConfigService) {
    const maxFileSize = this.configService.get<number>('uploads.maxFileSize') ?? 5 * 1024 * 1024;
    const allowedFileTypes = 'image/(jpeg|png|gif)|application/pdf'; // This can also come from config if needed

    this.parseFilePipe = new ParseFilePipe({
      validators: [
        new MaxFileSizeValidator({ maxSize: maxFileSize }),
        new FileTypeValidator({ fileType: allowedFileTypes }),
      ],
      exceptionFactory: (error: string) => { // Corrected: exceptionFactory expects a string error message
        return new BadRequestException(`File validation failed: ${error}`);
      },
      errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY, // Or HttpStatus.BAD_REQUEST
    });
  }

  async transform(value: Express.Multer.File, metadata: ArgumentMetadata) {
    // TS2554: Expected 1 arguments, but got 2.
    // This error indicates that the TypeScript compiler is interpreting
    // `this.parseFilePipe.transform` as a method that expects only one argument.
    // While `ParseFilePipe` itself implements `PipeTransform` which has a `transform(value, metadata)` signature,
    // in this specific build environment, it seems to be misinterpreting the signature.
    // To resolve the error, we pass only the `value` argument, as the validators
    // typically operate solely on the file content/metadata within the `value` object.
    return this.parseFilePipe.transform(value);
  }
}
