# Mortgage Calculator

A modern, dark-themed mortgage calculator built as a lightweight single-page
PHP application. No frameworks, no databases, no build step required.

## Requirements

- PHP 8.4+ (or any modern web server — the app is 100% client-side JS; PHP
  is only used for templating and can be replaced with plain HTML if needed)
- Any web server: Apache, Nginx, LiteSpeed, etc.

## File structure

```
mortgage-calculator/
├── index.php               ← Main page (edit $canonical before deploying)
├── assets/
│   ├── css/
│   │   └── style.css       ← All styles
│   └── js/
│       └── calculator.js   ← All calculation & UI logic
└── README.md
```

## Deployment steps

1. **Upload** all files to your hosting server, preserving the directory
   structure above.

2. **Set the canonical URL** — open `index.php` and update line 5:
   ```php
   $canonical = 'https://yourdomain.com/';
   ```

3. **Verify permissions** — files should be readable by the web server
   (typically `644` for files, `755` for directories).

4. **Visit** `https://yourdomain.com/` in your browser. No build step,
   no composer install, no database setup required.

## Apache (.htaccess — optional)

If you want clean URLs or HTTPS redirect, create a `.htaccess` file:

```apache
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

## Nginx (optional snippet)

```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;
    root /var/www/mortgage-calculator;
    index index.php;

    location ~ \.php$ {
        fastcgi_pass unix:/run/php/php8.4-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
```

## Customisation

| What                  | Where                                     |
|-----------------------|-------------------------------------------|
| Accent colours        | `:root` variables in `style.css`          |
| Default loan values   | `value=""` attributes in `index.php`      |
| Slider min/max range  | `min`/`max` attributes in `index.php`     |
| Page title / meta     | Top of `index.php`                        |
| Calculation logic     | `calc()` in `calculator.js`               |

## Browser support

Tested on Chrome 120+, Firefox 121+, Safari 17+, Edge 120+.
Uses only Baseline 2023 web APIs — no polyfills needed.

## Disclaimer

Results are estimates for informational purposes only and do not constitute
financial advice.
