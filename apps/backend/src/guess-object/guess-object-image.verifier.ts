import { ErrorCode } from '@cityborn/api';
import { CITYBORN_USER_AGENT } from '@cityborn/core';
import { BadRequestException, Injectable } from '@nestjs/common';

const MAX_IMAGE_BYTES: number = 1_000_000;

const DOWNLOAD_TIMEOUT_MS: number = 10_000;

async function downloadImage(image: string): Promise<ArrayBuffer> {
  const imageUrl: URL = new URL(image);
  if (imageUrl.protocol !== 'https:') {
    throw new Error(`Image protocol ${imageUrl.protocol} is not allowed`);
  }
  const response: Response = await fetch(imageUrl, {
    headers: { 'User-Agent': CITYBORN_USER_AGENT },
    signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
  });
  const contentType: string =
    response.headers.get('content-type')?.toLowerCase() ?? '';
  if (!response.ok || !contentType.startsWith('image/')) {
    await response.body?.cancel();
    throw new Error(
      `Image download failed with status ${response.status} and content type ${contentType}`,
    );
  }
  return response.arrayBuffer();
}

@Injectable()
export class GuessObjectImageVerifier {
  async verify(image: string): Promise<void> {
    const imageBytes: ArrayBuffer = await downloadImage(image).catch(
      (error: unknown): never => {
        throw new BadRequestException(
          {
            code: ErrorCode.GUESS_OBJECTS_IMAGE_UNREACHABLE,
            message: 'Guess object image is unreachable',
          },
          { cause: error },
        );
      },
    );
    if (imageBytes.byteLength > MAX_IMAGE_BYTES) {
      throw new BadRequestException({
        code: ErrorCode.GUESS_OBJECTS_IMAGE_TOO_LARGE,
        message: 'Guess object image exceeds 1 MB',
      });
    }
  }
}
