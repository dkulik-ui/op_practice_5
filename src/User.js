/**
 * Validates an email address format.
 * @param {string} email
 * @returns {boolean}
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const VALID_ROLES = ['admin', 'user', 'moderator'];

/**
 * Creates a User object with methods and validation.
 * @param {Object} params - User parameters
 * @param {number} params.id - Unique user ID
 * @param {string} params.name - User's full name
 * @param {string} params.email - User's email address
 * @param {string} [params.role='user'] - User's role (admin, user, moderator)
 * @param {Date} [params.createdAt] - Creation timestamp
 * @returns {Object} User object
 */
const createUser = ({ id, name, email, role = 'user', createdAt = new Date() }) => {
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    throw new Error('Name is required and must be a non-empty string');
  }

  if (!email || !isValidEmail(email)) {
    throw new Error(`Invalid email: ${email}`);
  }

  if (!VALID_ROLES.includes(role)) {
    throw new Error(`Invalid role: ${role}. Must be one of: ${VALID_ROLES.join(', ')}`);
  }

  return {
    id,
    name: name.trim(),
    email: email.toLowerCase().trim(),
    role,
    createdAt: createdAt instanceof Date ? createdAt : new Date(createdAt),

    /**
     * Returns formatted user information string.
     * @returns {string}
     */
    getInfo() {
      return `[${this.id}] ${this.name} (${this.email}) - ${this.role}`;
    },

    /**
     * Returns a new User object with updated profile fields.
     * Immutable - does not mutate the original object.
     * @param {Object} updates - Fields to update (name, email, role)
     * @returns {Object} New User object
     */
    updateProfile(updates) {
      const { name: newName, email: newEmail, role: newRole } = updates;

      if (newEmail !== undefined && !isValidEmail(newEmail)) {
        throw new Error(`Invalid email: ${newEmail}`);
      }

      if (newName !== undefined && (typeof newName !== 'string' || newName.trim().length === 0)) {
        throw new Error('Name must be a non-empty string');
      }

      if (newRole !== undefined && !VALID_ROLES.includes(newRole)) {
        throw new Error(`Invalid role: ${newRole}. Must be one of: ${VALID_ROLES.join(', ')}`);
      }

      return createUser({
        id: this.id,
        name: newName !== undefined ? newName : this.name,
        email: newEmail !== undefined ? newEmail : this.email,
        role: newRole !== undefined ? newRole : this.role,
        createdAt: this.createdAt,
      });
    },

    /**
     * Checks if the user has admin role.
     * @returns {boolean}
     */
    isAdmin() {
      return this.role === 'admin';
    },
  };
};

module.exports = { createUser, isValidEmail, VALID_ROLES };