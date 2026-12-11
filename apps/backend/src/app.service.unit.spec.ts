import { AppService } from './app.service';

describe('AppService.getHello', () => {
  it('returns the health greeting', () => {
    const appService: AppService = new AppService();

    const greeting: string = appService.getHello();

    expect(greeting).toBe('Hello World!');
  });
});
