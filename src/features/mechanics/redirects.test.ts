import nextConfig from '../../../next.config';

it('permanently redirects the former HP article to the attributes article', async () => {
  expect(await nextConfig.redirects?.()).toContainEqual({
    source: '/mechanics/hp/',
    destination: '/mechanics/role/',
    permanent: true,
  });
});
