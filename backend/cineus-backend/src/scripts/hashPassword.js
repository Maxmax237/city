const bcrypt = require('bcryptjs');

const password = process.argv[2];
if (!password) {
  console.error('Usage: npm run hash-password -- "MonMotDePasseSuperSecret"');
  process.exit(1);
}

bcrypt.hash(password, 10).then((hash) => {
  console.log('\nColle cette ligne dans ton fichier .env :\n');
  console.log(`ADMIN_PASSWORD_HASH=${hash}\n`);
});
