const { createUserManager } = require('../src/UserManager');

describe('UserManager', () => {
  let manager;

  beforeEach(() => {
    manager = createUserManager();
  });

  describe('createUser()', () => {
    test('creates user with auto-incremented id', () => {
      const u1 = manager.createUser({ name: 'Alice', email: 'alice@test.com' });
      const u2 = manager.createUser({ name: 'Bob', email: 'bob@test.com' });
      expect(u1.id).toBe(1);
      expect(u2.id).toBe(2);
    });

    test('creates user with specified role', () => {
      const user = manager.createUser({ name: 'Admin', email: 'admin@test.com', role: 'admin' });
      expect(user.role).toBe('admin');
    });

    test('throws on duplicate email', () => {
      manager.createUser({ name: 'A', email: 'dup@test.com' });
      expect(() => manager.createUser({ name: 'B', email: 'dup@test.com' })).toThrow('already exists');
    });

    test('throws on invalid data', () => {
      expect(() => manager.createUser({ name: '', email: 'a@b.com' })).toThrow();
    });

    test('increments count', () => {
      expect(manager.count).toBe(0);
      manager.createUser({ name: 'A', email: 'a@b.com' });
      expect(manager.count).toBe(1);
    });
  });

  describe('getUser()', () => {
    test('returns user by id', () => {
      manager.createUser({ name: 'Alice', email: 'alice@test.com' });
      const user = manager.getUser(1);
      expect(user.name).toBe('Alice');
    });

    test('returns a copy (immutable)', () => {
      manager.createUser({ name: 'Alice', email: 'alice@test.com' });
      const copy = manager.getUser(1);
      copy.name = 'Hacked';
      expect(manager.getUser(1).name).toBe('Alice');
    });

    test('throws if user not found', () => {
      expect(() => manager.getUser(999)).toThrow('not found');
    });
  });

  describe('updateUser()', () => {
    test('updates user fields', () => {
      manager.createUser({ name: 'Alice', email: 'alice@test.com' });
      const updated = manager.updateUser(1, { name: 'Alice Smith' });
      expect(updated.name).toBe('Alice Smith');
    });

    test('persists update in store', () => {
      manager.createUser({ name: 'Alice', email: 'alice@test.com' });
      manager.updateUser(1, { name: 'Alice Updated' });
      expect(manager.getUser(1).name).toBe('Alice Updated');
    });

    test('throws if user not found', () => {
      expect(() => manager.updateUser(999, { name: 'X' })).toThrow('not found');
    });

    test('throws on duplicate email update', () => {
      manager.createUser({ name: 'A', email: 'a@test.com' });
      manager.createUser({ name: 'B', email: 'b@test.com' });
      expect(() => manager.updateUser(2, { email: 'a@test.com' })).toThrow('already exists');
    });

    test('allows updating email to the same value', () => {
      manager.createUser({ name: 'A', email: 'a@test.com' });
      expect(() => manager.updateUser(1, { email: 'a@test.com' })).not.toThrow();
    });
  });

  describe('deleteUser()', () => {
    test('deletes user', () => {
      manager.createUser({ name: 'Alice', email: 'alice@test.com' });
      expect(manager.deleteUser(1)).toBe(true);
      expect(manager.count).toBe(0);
    });

    test('throws if user not found', () => {
      expect(() => manager.deleteUser(999)).toThrow('not found');
    });
  });

  describe('getAllUsers()', () => {
    test('returns empty array when no users', () => {
      expect(manager.getAllUsers()).toEqual([]);
    });

    test('returns all users', () => {
      manager.createUser({ name: 'A', email: 'a@test.com' });
      manager.createUser({ name: 'B', email: 'b@test.com' });
      const all = manager.getAllUsers();
      expect(all).toHaveLength(2);
    });

    test('returns copies (immutable)', () => {
      manager.createUser({ name: 'A', email: 'a@test.com' });
      const all = manager.getAllUsers();
      all[0].name = 'Hacked';
      expect(manager.getUser(1).name).toBe('A');
    });
  });

  describe('getUsersByRole()', () => {
    beforeEach(() => {
      manager.createUser({ name: 'Admin1', email: 'admin1@test.com', role: 'admin' });
      manager.createUser({ name: 'User1', email: 'user1@test.com', role: 'user' });
      manager.createUser({ name: 'Admin2', email: 'admin2@test.com', role: 'admin' });
      manager.createUser({ name: 'Mod', email: 'mod@test.com', role: 'moderator' });
    });

    test('filters by admin role', () => {
      const admins = manager.getUsersByRole('admin');
      expect(admins).toHaveLength(2);
      admins.forEach((u) => expect(u.role).toBe('admin'));
    });

    test('filters by user role', () => {
      const users = manager.getUsersByRole('user');
      expect(users).toHaveLength(1);
      expect(users[0].name).toBe('User1');
    });

    test('returns empty for non-matching role', () => {
      expect(manager.getUsersByRole('guest')).toEqual([]);
    });
  });

  describe('count getter', () => {
    test('reflects current user count', () => {
      expect(manager.count).toBe(0);
      manager.createUser({ name: 'A', email: 'a@test.com' });
      expect(manager.count).toBe(1);
      manager.createUser({ name: 'B', email: 'b@test.com' });
      expect(manager.count).toBe(2);
      manager.deleteUser(1);
      expect(manager.count).toBe(1);
    });
  });
});