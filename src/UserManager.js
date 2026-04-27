const { createUser } = require('./User');

/**
 * Creates a UserManager with private storage using closures.
 * All operations are immutable - original user objects are never mutated.
 * @returns {Object} UserManager API
 */
const createUserManager = () => {
  /** @private */
  const _users = new Map();
  let _nextId = 1;

  return {
    /**
     * Current number of users.
     * @type {number}
     */
    get count() {
      return _users.size;
    },

    /**
     * Creates a new user and adds to the store.
     * @param {Object} data - User data (name, email, role)
     * @returns {Object} Created User object
     */
    createUser({ name, email, role }) {
      // Check for duplicate email
      for (const user of _users.values()) {
        if (user.email === email.toLowerCase().trim()) {
          throw new Error(`User with email ${email} already exists`);
        }
      }

      const id = _nextId++;
      const user = createUser({ id, name, email, role });
      _users.set(id, user);
      return { ...user, getInfo: user.getInfo, updateProfile: user.updateProfile, isAdmin: user.isAdmin };
    },

    /**
     * Retrieves a user by ID.
     * @param {number} id - User ID
     * @returns {Object} User object
     */
    getUser(id) {
      const user = _users.get(id);
      if (!user) {
        throw new Error(`User with id ${id} not found`);
      }
      return { ...user };
    },

    /**
     * Updates a user by ID with provided data. Immutable operation.
     * @param {number} id - User ID
     * @param {Object} data - Fields to update
     * @returns {Object} Updated User object
     */
    updateUser(id, data) {
      const user = _users.get(id);
      if (!user) {
        throw new Error(`User with id ${id} not found`);
      }

      // Check for duplicate email if email is being updated
      if (data.email) {
        const normalizedEmail = data.email.toLowerCase().trim();
        for (const [existingId, existingUser] of _users.entries()) {
          if (existingId !== id && existingUser.email === normalizedEmail) {
            throw new Error(`User with email ${data.email} already exists`);
          }
        }
      }

      const updatedUser = user.updateProfile(data);
      _users.set(id, updatedUser);
      return { ...updatedUser };
    },

    /**
     * Deletes a user by ID.
     * @param {number} id - User ID
     * @returns {boolean} true if deleted
     */
    deleteUser(id) {
      if (!_users.has(id)) {
        throw new Error(`User with id ${id} not found`);
      }
      return _users.delete(id);
    },

    /**
     * Returns all users as an array.
     * @returns {Object[]} Array of User objects (copies)
     */
    getAllUsers() {
      return Array.from(_users.values()).map((user) => ({ ...user }));
    },

    /**
     * Returns users filtered by role.
     * @param {string} role - Role to filter by
     * @returns {Object[]} Filtered array of User objects
     */
    getUsersByRole(role) {
      return Array.from(_users.values())
        .filter((user) => user.role === role)
        .map((user) => ({ ...user }));
    },
  };
};

module.exports = { createUserManager };