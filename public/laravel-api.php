<?php

/*
 * Front controller for /api/* on Hostinger shared hosting.
 *
 * public_html holds only the static build. Laravel lives one level up in
 * ../laravel, so its code, .env, logs and vendor/ can never be served as
 * files. The root .htaccess rewrites ^api/ to this file; the request URI
 * (/api/v1/...) is passed through unchanged, so Laravel's routes match.
 *
 * Copied into build/ by Vite (frontend/public). Contains no secrets.
 */

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

$base = dirname(__DIR__).'/laravel';

if (file_exists($maintenance = $base.'/storage/framework/maintenance.php')) {
    require $maintenance;
}

require $base.'/vendor/autoload.php';

/** @var Application $app */
$app = require_once $base.'/bootstrap/app.php';

$app->handleRequest(Request::capture());
