const { createUser, isValidEmail, VALID_ROLES } = require('../src/User');

describe('isValidEmail', () => {
  test('accepts valid emails', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
    expect(isValidEmail('test.name@domain.org')).toBe(true);
  });

  test('rejects invalid emails', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('noatsign')).toBe(false);
    expect(isValidEmail('@no-local.com')).toBe(false);
    expect(isValidEmail('no-domain@')).toBe(false);
    expect(isValidEmail('spaces in@email.com')).toBe(false);
  });
});

describe('createUser', () => {
  const validData = { id: 1, name: 'John Doe', email: 'john@example.com' };

  test('creates user with valid data', () => {
    const user = createUser(validData);
    expect(user.id).toBe(1);
    expect(user.name).toBe('John Doe');
    expect(user.email).toBe('john@example.com');
    expect(user.role).toBe('user');
    expect(user.createdAt).toBeInstanceOf(Date);
  });

  test('assigns default role "user"', () => {
    const user = createUser(validData);
    expect(user.role).toBe('user');
  });

  test('trims name and lowercases email', () => {
    const user = createUser({ id: 1, name: '  Jane  ', email: 'JANE@Example.COM' });
    expect(user.name).toBe('Jane');
    expect(user.email).toBe('jane@example.com');
  });

  test('throws on empty name', () => {
    expect(() => createUser({ id: 1, name: '', email: 'a@b.com' })).toThrow('Name is required');
  });

  test('throws on invalid email', () => {
    expect(() => createUser({ id: 1, name: 'X', email: 'bad' })).toThrow('Invalid email');
  });

  test('throws on invalid role', () => {
    expect(() => createUser({ id: 1, name: 'X', email: 'a@b.com', role: 'superadmin' })).toThrow('Invalid role');
  });

  test('accepts all valid roles', () => {
    VALID_ROLES.forEach((role) => {
      const user = createUser({ id: 1, name: 'X', email: 'a@b.com', role });
      expect(user.role).toBe(role);
    });
  });
});

describe('User methods', () => {
  let user;

  beforeEach(() => {
    user = createUser({ id: 1, name: 'Alice', email: 'alice@test.com', role: 'admin' });
  });

  describe('getInfo()', () => {
    test('returns formatted string', () => {
      expect(user.getInfo()).toBe('[1] Alice (alice@test.com) - admin');
    });
  });

  describe('isAdmin()', () => {
    test('returns true for admin', () => {
      expect(user.isAdmin()).toBe(true);
    });

    test('returns false for non-admin', () => {
      const regularUser = createUser({ id: 2, name: 'Bob', email: 'bob@test.com' });
      expect(regularUser.isAdmin()).toBe(false);
    });
  });

  describe('updateProfile()', () => {
    test('returns new user object (immutable)', () => {
      const updated = user.updateProfile({ name: 'Alice Updated' });
      expect(updated.name).toBe('Alice Updated');
      expect(user.name).toBe('Alice'); // original unchanged
    });

    test('updates email', () => {
      const updated = user.updateProfile({ email: 'newalice@test.com' });
      expect(updated.email).toBe('newalice@test.com');
    });

    test('updates role', () => {
      const updated = user.updateProfile({ role: 'moderator' });
      expect(updated.role).toBe('moderator');
    });

    test('preserves unchanged fields', () => {
      const updated = user.updateProfile({ name: 'New Name' });
      expect(updated.email).toBe('alice@test.com');
      expect(updated.role).toBe('admin');
      expect(updated.id).toBe(1);
      expect(updated.createdAt).toEqual(user.createdAt);
    });

    test('throws on invalid email update', () => {
      expect(() => user.updateProfile({ email: 'bad' })).toThrow('Invalid email');
    });

    test('throws on invalid role update', () => {
      expect(() => user.updateProfile({ role: 'boss' })).toThrow('Invalid role');
    });

    test('throws on empty name update', () => {
      expect(() => user.updateProfile({ name: '' })).toThrow('Name must be a non-empty string');
    });
  });
});