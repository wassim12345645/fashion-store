// Predefined 11-digit codes for each user (non-random, easy to remember)
const users = [
  { name: 'wassim', role: 'ADMIN',    email: 'wassim@marketplace.dz',  code: '11111111111' },
  { name: 'aymen',  role: 'SELLER',   email: 'aymen@marketplace.dz',   code: '22222222222' },
  { name: 'anes',   role: 'SELLER',   email: 'anes@marketplace.dz',    code: '33333333333' },
  { name: 'chakib', role: 'SELLER',   email: 'chakib@marketplace.dz',  code: '44444444444' },
  { name: 'oussama',role: 'SELLER',   email: 'oussama@marketplace.dz', code: '55555555555' },
];

console.log('🔐 PREDEFINED 11-DIGIT ACCESS CODES');
console.log('═'.repeat(60));

users.forEach(user => {
  console.log(`${user.name.padEnd(10)} | ${user.role.padEnd(6)} | ${user.code} | ${user.email}`);
});

console.log('═'.repeat(60));
console.log('\n📋 EACH USER HAS THEIR OWN UNIQUE CODE');
console.log('🔑 Login: EMAIL + CODE at /auth/signin\n');
