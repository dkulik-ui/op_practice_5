const { createUserManager } = require('./UserManager');

console.log('User Management System Demo\n');

const manager = createUserManager();

console.log('Creating users');
const alice = manager.createUser({ name: 'Alice Johnson', email: 'alice@company.com', role: 'admin' });
const bob = manager.createUser({ name: 'Bob Smith', email: 'bob@company.com', role: 'user' });
const carol = manager.createUser({ name: 'Carol White', email: 'carol@company.com', role: 'moderator' });
const dave = manager.createUser({ name: 'Dave Brown', email: 'dave@company.com', role: 'user' });

console.log('Created:', alice.getInfo());
console.log('Created:', bob.getInfo());
console.log('Created:', carol.getInfo());
console.log('Created:', dave.getInfo());
console.log(`Total users: ${manager.count}\n`);

console.log('Get user by ID');
const fetched = manager.getUser(1);
console.log('User #1:', fetched.name, '-', fetched.email, '\n');

console.log('Update user');
const updatedBob = manager.updateUser(2, { name: 'Robert Smith', role: 'moderator' });
console.log('Updated Bob:', updatedBob.name, '- role:', updatedBob.role, '\n');

console.log('Admin check');
console.log('Alice isAdmin:', manager.getUser(1).role === 'admin');
console.log('Bob isAdmin:', manager.getUser(2).role === 'admin', '\n');

console.log('Users by role');
const admins = manager.getUsersByRole('admin');
console.log('Admins:', admins.map((u) => u.name).join(','));

const moderators = manager.getUsersByRole('moderator');
console.log('Moderators:', moderators.map((u) => u.name).join(','));

const users = manager.getUsersByRole('user');
console.log('Users:', users.map((u) => u.name).join(','), '\n');

console.log('Delete user');
manager.deleteUser(4);
console.log('Deleted Dave (id: 4)');
console.log(`Total users after deletion: ${manager.count}\n`);

console.log('All remaining users');
manager.getAllUsers().forEach((u) => {
  console.log(`  [${u.id}] ${u.name} (${u.email}) - ${u.role}`);
});

console.log('\n Validation demos');
try {
  manager.createUser({ name: '', email: 'x@y.com' });
} catch (error) {
  console.log('Empty name error:', error.message);
}

try {
  manager.createUser({ name: 'Test', email: 'invalid-email' });
} catch (error) {
  console.log('Invalid email error:', error.message);
}

try {
  manager.createUser({ name: 'Dup', email: 'alice@company.com' });
} catch (error) {
  console.log('Duplicate email error:', error.message);
}

try {
  manager.getUser(999);
} catch (error) {
  console.log('Not found error:', error.message);
}

console.log('\nDemo complete');
