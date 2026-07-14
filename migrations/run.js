const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function run() {
  const ssl = process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' }
    : false;

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    multipleStatements: true,
    ssl
  });

  console.log('Conectado a MySQL');

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await connection.query(`USE \`${process.env.DB_NAME}\``);
  console.log('Base de datos lista');

  const sql = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.toUpperCase().startsWith('CREATE DATABASE') && !s.toUpperCase().startsWith('USE '));

  for (const stmt of statements) {
    await connection.query(stmt + ';');
  }
  console.log('Tablas creadas');

  const [users] = await connection.query('SELECT COUNT(*) AS count FROM users');
  if (users[0].count === 0) {
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash('admin123', 10);
    await connection.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Admin', 'admin@tienda.com', hash, 'admin']
    );
    console.log('Admin creado: admin@tienda.com / admin123');
  } else {
    console.log('Admin ya existe, omitiendo seed');
  }

  const [categories] = await connection.query('SELECT COUNT(*) AS count FROM categories');
  if (categories[0].count === 0) {
    const catData = [
      ['Ropa', 'Ropa y accesorios para niños y niñas'],
      ['Juguetes', 'Juguetes educativos y de entretenimiento'],
      ['Calzado', 'Zapatos, sandalias y tenis'],
      ['Libros', 'Libros infantiles y cuentos'],
      ['Accesorios', 'Mochilas, loncheras y más']
    ];
    for (const [name, desc] of catData) {
      await connection.query('INSERT INTO categories (name, description) VALUES (?, ?)', [name, desc]);
    }

    const prodData = [
      [1, 'Camiseta de Dinosaurios', 'Camiseta 100% algodón con estampado de dinosaurios', 15.99, 50, 'https://placehold.co/300x200/e91e63/white?text=Camiseta+Dinos'],
      [1, 'Vestido de Princesa', 'Vestido de tul con aplicaciones de glitter', 25.50, 30, 'https://placehold.co/300x200/9c27b0/white?text=Vestido'],
      [2, 'Bloques de Construcción', 'Set de 100 piezas de bloques de colores', 35.00, 25, 'https://placehold.co/300x200/2196f3/white?text=Bloques'],
      [2, 'Muñeca de Trapo', 'Muñeca artesanal de tela hipoalergénica', 18.99, 40, 'https://placehold.co/300x200/4caf50/white?text=Muñeca'],
      [3, 'Tenis Escolares', 'Tenis cómodos para uso diario', 45.00, 20, 'https://placehold.co/300x200/ff9800/white?text=Tenis'],
      [4, 'El Principito', 'Edición ilustrada del clásico infantil', 12.90, 60, 'https://placehold.co/300x200/795548/white?text=Principito'],
      [5, 'Mochila Escolar', 'Mochila ergonómica con diseño infantil', 29.99, 35, 'https://placehold.co/300x200/607d8b/white?text=Mochila']
    ];
    for (const [catId, name, desc, price, stock, img] of prodData) {
      await connection.query(
        'INSERT INTO products (category_id, name, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)',
        [catId, name, desc, price, stock, img]
      );
    }
    console.log('Datos de ejemplo insertados (7 productos, 5 categorías)');
  } else {
    console.log('Datos ya existen, omitiendo seed');
  }

  await connection.end();
  console.log('Migración completada exitosamente');
}

run().catch(err => {
  console.error('Error en migración:', err.message);
  process.exit(1);
});
