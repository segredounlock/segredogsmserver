FROM php:8.3-apache
RUN a2enmod rewrite && mkdir -p /var/www/html/logs && chown -R www-data:www-data /var/www/html/logs
COPY selfhost/provider-php/000-default.conf /etc/apache2/sites-available/000-default.conf
COPY php-backend /var/www/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD curl -f http://127.0.0.1/api/provider/health || exit 1
