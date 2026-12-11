import type { DeepMocked } from '@golevelup/ts-jest';
import { createMock } from '@golevelup/ts-jest';
import { MailService } from './mail.service';
import type { MailProvider, SendMailOptions } from './providers/mail.provider';

describe('MailService.sendMail', () => {
  it('delegates the message to the configured provider', async () => {
    const mailProvider: DeepMocked<MailProvider> = createMock<MailProvider>();
    const mailService: MailService = new MailService(mailProvider);
    const options: SendMailOptions = {
      to: 'user@cityborn.test',
      subject: 'Welcome',
      html: '<p>Welcome</p>',
    };
    mailProvider.sendMail.mockResolvedValue(undefined);

    await mailService.sendMail(options);

    expect(mailProvider.sendMail).toHaveBeenCalledWith(options);
  });
});
