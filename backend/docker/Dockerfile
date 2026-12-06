FROM php:8.2-apache

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

RUN apt-get update && apt-get install -y --no-install-recommends \
    libaio1t64 libaio-dev libonig-dev libzip-dev libpng-dev libjpeg62-turbo-dev libfreetype6-dev \
    libssl-dev unzip curl build-essential \
 && docker-php-ext-configure gd --with-freetype --with-jpeg \
 && docker-php-ext-install -j$(nproc) bcmath gd mbstring pdo pdo_mysql zip \
 && ln -sf /usr/lib/x86_64-linux-gnu/libaio.so.1t64 /usr/lib/x86_64-linux-gnu/libaio.so.1 \
 && rm -rf /var/lib/apt/lists/*

RUN mkdir -p /opt/oracle && cd /opt/oracle \
 && curl -fsSL -o basic.zip https://download.oracle.com/otn_software/linux/instantclient/2124000/instantclient-basic-linux.x64-21.24.0.0.0dbru.zip \
 && curl -fsSL -o sdk.zip https://download.oracle.com/otn_software/linux/instantclient/2124000/instantclient-sdk-linux.x64-21.24.0.0.0dbru.zip \
 && unzip -oq basic.zip && unzip -oq sdk.zip \
 && mv instantclient_21_24 instantclient \
 && echo 'instantclient,/opt/oracle/instantclient' | pecl install oci8 \
 && docker-php-ext-enable oci8 \
 && pecl install mongodb \
 && docker-php-ext-enable mongodb \
 && rm -f basic.zip sdk.zip

COPY apache-vhost.conf /etc/apache2/sites-available/000-default.conf
COPY php-uploads.ini /usr/local/etc/php/conf.d/zz-parkcontrol-uploads.ini
COPY entrypoint.sh /usr/local/bin/parkcontrol-entrypoint
RUN a2enmod rewrite && chmod +x /usr/local/bin/parkcontrol-entrypoint
ENV LD_LIBRARY_PATH=/opt/oracle/instantclient
ENTRYPOINT ["parkcontrol-entrypoint"]
CMD ["apache2-foreground"]
