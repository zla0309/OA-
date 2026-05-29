const mysql = require('mysql2/promise');

async function main() {
  const connection = await mysql.createConnection({
    host: '39.96.37.170',
    port: 3306,
    user: 'root',
    password: 'YourPassword123',
    database: 'oa'
  }).catch(e => {
    return mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: 'f1422141',
      database: 'smart_oa'
    });
  });

  const [rows] = await connection.execute('SELECT * FROM approval ORDER BY id DESC LIMIT 10');
  console.log("APPROVALS:", rows);

  const [nodes] = await connection.execute('SELECT * FROM approval_node ORDER BY id DESC LIMIT 10');
  console.log("NODES:", nodes);

  const [salaries] = await connection.execute('SELECT * FROM salary ORDER BY id DESC LIMIT 10');
  console.log("SALARIES:", salaries);

  await connection.end();
}

main().catch(console.error);
