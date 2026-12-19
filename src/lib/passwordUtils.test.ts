/** @jest-environment node */
import { createHash } from 'node:crypto';

import { checkLocalPasswordStrength } from './passwordStrength';
import { checkPasswordStrength } from './passwordUtils';

jest.mock('server-only', () => ({}), { virtual: true });

it('keeps local feedback network-free and retains the server breach check', async () => {
  const password = 'Example-Only123';
  const digest = createHash('sha1').update(password).digest('hex').toUpperCase();
  const request = jest
    .spyOn(global, 'fetch')
    .mockResolvedValue(new Response(digest.slice(5) + ':1'));
  await expect(checkLocalPasswordStrength(password)).resolves.toMatchObject({ strength: 4 });
  await expect(checkPasswordStrength('x')).resolves.toMatchObject({ strength: 1 });
  expect(request).not.toHaveBeenCalled();
  await expect(checkPasswordStrength(password)).resolves.toMatchObject({
    strength: 1,
    reason: expect.stringContaining('泄露'),
  });
  expect(request).toHaveBeenCalledTimes(1);
  expect(request).toHaveBeenCalledWith(
    'https://api.pwnedpasswords.com/range/' + digest.slice(0, 5),
    { headers: { 'Add-Padding': 'true' } }
  );
  request.mockResolvedValueOnce(new Response(''));
  await expect(checkPasswordStrength(password)).resolves.toEqual(
    await checkLocalPasswordStrength(password)
  );
});
