const jwt = require('jsonwebtoken');
const { signAccessToken, hashToken } = require('../../src/services/token.service');

describe('token.service', () => {
  it('signe un access token HS256 contenant uniquement id (sub) et rôle', () => {
    const token = signAccessToken({ id: 'user-123', role: 'ADMIN', email: 'secret@kruse.test' });
    const { header, payload } = jwt.decode(token, { complete: true });

    expect(header.alg).toBe('HS256');
    expect(payload.sub).toBe('user-123');
    expect(payload.role).toBe('ADMIN');
    expect(payload).not.toHaveProperty('email');
    expect(payload.exp - payload.iat).toBe(15 * 60);
  });

  it('refuse un token signé avec un autre secret', () => {
    const forged = jwt.sign({ role: 'ADMIN' }, 'un-autre-secret', { subject: 'pirate' });

    expect(() => jwt.verify(forged, process.env.JWT_ACCESS_SECRET)).toThrow();
  });

  it('hashe en SHA-256 hexadécimal (64 caractères), de façon déterministe', () => {
    expect(hashToken('abc')).toMatch(/^[a-f0-9]{64}$/);
    expect(hashToken('abc')).toBe(hashToken('abc'));
    expect(hashToken('abc')).not.toBe(hashToken('abd'));
  });
});
