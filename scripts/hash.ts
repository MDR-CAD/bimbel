/* Membuat hash bcrypt untuk password admin.
   Pakai:  npm run hash -- PasswordBaruAnda
   Lalu tempel hasilnya ke kolom password_hash di tab "admins" di Google Sheet. */
import { hashSync } from 'bcryptjs';

const pw = process.argv[2];
if (!pw || pw.length < 8) {
  console.error('Pakai: npm run hash -- <password minimal 8 karakter>');
  process.exit(1);
}
console.log(hashSync(pw, 12));
