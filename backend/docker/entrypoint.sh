#!/bin/sh
set -e

cd /var/www/html

# El código se monta desde Windows, pero vendor vive en un volumen Linux.
if [ ! -f vendor/autoload.php ]; then
    echo "[ParkControl] Instalando dependencias de Composer en el volumen de la API..."
    composer install --no-interaction --prefer-dist --optimize-autoloader --no-progress
fi

mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache 2>/dev/null || true

# Genera la caché de configuración con las variables del contenedor.
php artisan config:cache >/dev/null 2>&1 || true

exec apache2-foreground
