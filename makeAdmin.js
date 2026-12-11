const db = require('./database');

const result = db.prepare(`
    UPDATE users
    SET role = ?
    WHERE email = ?
`).run('admin', 'pragatibkhot@gmail.com');

console.log('Updated rows:', result.changes);

const user = db.prepare(`
    SELECT id, name, email, role
    FROM users
    WHERE email = ?
`).get('pragatibkhot@gmail.com');

console.log(user);

db.close();