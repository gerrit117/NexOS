import test from 'node:test';
import assert from 'node:assert/strict';
import { imageRef } from '../src/lib/dockerImage.ts';

test('Image, Pull-Befehl, offizieller Link und Repository-Link', () => {
  for (const value of ['nginx:alpine','docker pull nginx:alpine','https://hub.docker.com/_/nginx/tags/alpine','docker.io/library/nginx:alpine']) {
    assert.deepEqual(imageRef(value), {repo:'library/nginx',tag:'alpine'});
  }
  assert.deepEqual(imageRef('https://hub.docker.com/r/traefik/whoami/tags'), { repo:'traefik/whoami', tag:'latest' });
  assert.throws(() => imageRef('https://example.org/r/test/image'));
  assert.throws(() => imageRef('ghcr.io/a/b'));
});
