<?php
/**
 * Helpers de autenticação do painel admin
 */

require_once __DIR__ . '/config.php';

function startAdminSession() {
    if (session_status() === PHP_SESSION_NONE) {
        session_name(SESSION_NAME);
        session_set_cookie_params([
            'lifetime' => SESSION_LIFETIME,
            'path' => '/php-backend/admin/',
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_start();
    }
}

function isLoggedIn() {
    startAdminSession();
    return isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
}

function requireLogin() {
    if (!isLoggedIn()) {
        header('Location: login.php');
        exit;
    }
}

function login($user, $pass) {
    if ($user === ADMIN_USER && password_verify($pass, ADMIN_PASS_HASH)) {
        startAdminSession();
        $_SESSION['admin_logged_in'] = true;
        $_SESSION['admin_user'] = $user;
        $_SESSION['login_time'] = time();
        return true;
    }
    return false;
}

function logout() {
    startAdminSession();
    session_destroy();
}
