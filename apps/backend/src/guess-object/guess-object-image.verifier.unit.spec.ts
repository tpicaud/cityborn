import { ErrorCode } from '@cityborn/api';
import { GuessObjectImageVerifier } from './guess-object-image.verifier';

const image: string = 'https://upload.wikimedia.org/marie-curie.jpg';

describe('GuessObjectImageVerifier.verify', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('accepts an image of 1 MB', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response(new Uint8Array(1_000_000), {
        status: 200,
        headers: { 'content-type': 'image/jpeg' },
      }),
    );
    const guessObjectImageVerifier: GuessObjectImageVerifier =
      new GuessObjectImageVerifier();

    await expect(
      guessObjectImageVerifier.verify(image),
    ).resolves.toBeUndefined();
  });

  it('accepts an image whose content type is uppercase', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response(new Uint8Array(1), {
        status: 200,
        headers: { 'content-type': 'Image/JPEG' },
      }),
    );
    const guessObjectImageVerifier: GuessObjectImageVerifier =
      new GuessObjectImageVerifier();

    await expect(
      guessObjectImageVerifier.verify(image),
    ).resolves.toBeUndefined();
  });

  it('rejects an image larger than 1 MB', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response(new Uint8Array(1_000_001), {
        status: 200,
        headers: { 'content-type': 'image/jpeg' },
      }),
    );
    const guessObjectImageVerifier: GuessObjectImageVerifier =
      new GuessObjectImageVerifier();

    await expect(guessObjectImageVerifier.verify(image)).rejects.toMatchObject({
      response: { code: ErrorCode.GUESS_OBJECTS_IMAGE_TOO_LARGE },
    });
  });

  it('rejects an image whose download fails', async () => {
    jest
      .spyOn(global, 'fetch')
      .mockRejectedValue(new TypeError('fetch failed'));
    const guessObjectImageVerifier: GuessObjectImageVerifier =
      new GuessObjectImageVerifier();

    await expect(guessObjectImageVerifier.verify(image)).rejects.toMatchObject({
      response: { code: ErrorCode.GUESS_OBJECTS_IMAGE_UNREACHABLE },
    });
  });

  it('rejects a download that exceeds 10 seconds', async () => {
    const timeoutSpy: jest.SpyInstance = jest
      .spyOn(AbortSignal, 'timeout')
      .mockReturnValue(AbortSignal.abort());
    jest
      .spyOn(global, 'fetch')
      .mockImplementation(async (_input, init?: RequestInit) => {
        init?.signal?.throwIfAborted();
        return new Response(new Uint8Array(1), {
          status: 200,
          headers: { 'content-type': 'image/jpeg' },
        });
      });
    const guessObjectImageVerifier: GuessObjectImageVerifier =
      new GuessObjectImageVerifier();

    await expect(guessObjectImageVerifier.verify(image)).rejects.toMatchObject({
      response: { code: ErrorCode.GUESS_OBJECTS_IMAGE_UNREACHABLE },
    });
    expect(timeoutSpy).toHaveBeenCalledWith(10_000);
  });

  it('rejects a response that is not an image', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response('<html></html>', {
        status: 200,
        headers: { 'content-type': 'text/html; charset=UTF-8' },
      }),
    );
    const guessObjectImageVerifier: GuessObjectImageVerifier =
      new GuessObjectImageVerifier();

    await expect(guessObjectImageVerifier.verify(image)).rejects.toMatchObject({
      response: { code: ErrorCode.GUESS_OBJECTS_IMAGE_UNREACHABLE },
    });
  });

  it('rejects an image answered with status 404', async () => {
    jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(new Response(null, { status: 404 }));
    const guessObjectImageVerifier: GuessObjectImageVerifier =
      new GuessObjectImageVerifier();

    await expect(guessObjectImageVerifier.verify(image)).rejects.toMatchObject({
      response: { code: ErrorCode.GUESS_OBJECTS_IMAGE_UNREACHABLE },
    });
  });

  it.each(['http://upload.wikimedia.org/marie-curie.jpg', 'not an url'])(
    'rejects %s without downloading it',
    async (invalidImage: string) => {
      const fetchSpy: jest.SpyInstance = jest.spyOn(global, 'fetch');
      const guessObjectImageVerifier: GuessObjectImageVerifier =
        new GuessObjectImageVerifier();

      await expect(
        guessObjectImageVerifier.verify(invalidImage),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.GUESS_OBJECTS_IMAGE_UNREACHABLE },
      });
      expect(fetchSpy).not.toHaveBeenCalled();
    },
  );
});
