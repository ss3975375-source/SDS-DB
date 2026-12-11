import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('security plugins are registered before application routes', () => {
  const s = fs.readFileSync(new URL('../src/server.ts', import.meta.url), 'utf8');
  // Match the actual call site, not the `import { registerAccountRoutes } from ...`
  // statement at the top of the file — indexOf('registerAccountRoutes') alone always
  // finds the import first, which made this assertion pass or fail independent of the
  // real registration order.
  const registerAccountRoutesCall = s.indexOf('registerAccountRoutes(app)');
  assert.ok(registerAccountRoutesCall >= 0, 'expected a registerAccountRoutes(app) call site');
  assert.ok(s.indexOf('app.register(helmet') < registerAccountRoutesCall);
  assert.ok(s.indexOf('app.register(cors') < registerAccountRoutesCall);
  assert.ok(s.indexOf('app.register(rateLimit') < registerAccountRoutesCall);
});

test('authentication middleware verifies access JWTs', () => {
  const s = fs.readFileSync(new URL('../src/middleware/auth.ts', import.meta.url), 'utf8');
  assert.match(s, /jwtVerify/);
  assert.match(s, /algorithms:\s*\['HS256'\]/);
});
