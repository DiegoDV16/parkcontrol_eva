#!/bin/sh
set -e

cd /var/www/html

# Render entrega el puerto por variable de entorno.
PORT="${PORT:-8080}"
sed -i "s/^Listen 80$/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

mkdir -p \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    storage/app/public \
    bootstrap/cache

chown -R www-data:www-data storage bootstrap/cache 2>/dev/null || true

# Enlace público de las fotografías. Si el disco persistente ya existe, se reutiliza.
php artisan storage:link >/dev/null 2>&1 || true

# Cachea la configuración con las variables del servicio.
php artisan config:cache >/dev/null 2>&1 || true

exec apache2-foreground
