const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DIST = path.join(__dirname, 'dist');
const PUBLIC = path.join(__dirname, 'public');

function clean(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true });
  fs.mkdirSync(dir, { recursive: true });
}

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    entry.isDirectory() ? copyDir(s, d) : copyFile(s, d);
  }
}

function esbuild(input, output) {
  const opts = `--minify --allow-overwrite "${input}" --outfile="${output}"`;
  execSync(`npx esbuild ${opts}`, { stdio: 'pipe', encoding: 'utf8' });
}

function createEnvExample() {
  const content = [
    '# Configuracion del servidor',
    'PORT=3000',
    '',
    '# Base de datos MySQL',
    'DB_HOST=localhost',
    'DB_PORT=3306',
    'DB_USER=root',
    'DB_PASS=',
    'DB_NAME=compra_ventas',
    '',
    '# JWT (cambia esta clave por una segura)',
    'JWT_SECRET=cambia_esta_clave_por_una_segura',
    'JWT_EXPIRES_IN=7d',
    ''
  ].join('\n');
  fs.writeFileSync(path.join(DIST, '.env.example'), content);
}

async function build() {
  console.log('Limpiando dist/...');
  clean(DIST);

  console.log('Minificando CSS...');
  esbuild(
    path.join(PUBLIC, 'css', 'style.css'),
    path.join(DIST, 'public', 'css', 'style.css')
  );

  console.log('Minificando JS...');
  const jsDir = path.join(PUBLIC, 'js');
  const jsFiles = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'));
  for (const file of jsFiles) {
    esbuild(
      path.join(jsDir, file),
      path.join(DIST, 'public', 'js', file)
    );
  }

  console.log('Copiando index.html...');
  copyFile(
    path.join(PUBLIC, 'index.html'),
    path.join(DIST, 'public', 'index.html')
  );

  console.log('Copiando assets estaticos...');
  const imagesDir = path.join(PUBLIC, 'images');
  if (fs.existsSync(imagesDir)) {
    copyDir(imagesDir, path.join(DIST, 'public', 'images'));
  }

  console.log('Copiando archivos del servidor...');
  const srcFiles = ['server.js', 'package.json'];
  for (const file of srcFiles) {
    copyFile(path.join(__dirname, file), path.join(DIST, file));
  }
  const srcDirs = ['app', 'migrations', 'uploads'];
  for (const dir of srcDirs) {
    copyDir(path.join(__dirname, dir), path.join(DIST, dir));
  }

  console.log('Creando .env.example...');
  createEnvExample();

  console.log('\nBuild completado en dist/');
  console.log('Para desplegar:');
  console.log('  1. Sube el contenido de dist/ a tu hosting');
  console.log('  2. Ejecuta: npm install --production');
  console.log('  3. Crea el archivo .env con tus credenciales');
  console.log('  4. Ejecuta: npm start');
}

build().catch(err => {
  console.error('Build fallo:', err);
  process.exit(1);
});
