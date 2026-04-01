<?php
require_once __DIR__ . '/auth.php';

$error = '';

$redirect = $_GET['redirect'] ?? $_POST['redirect'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user = trim($_POST['username'] ?? '');
    $pass = $_POST['password'] ?? '';
    if (login($user, $pass)) {
        // Se tem callback do GitHub pendente, processar
        if ($redirect === 'github_callback' && !empty($_SESSION['github_pending_code'])) {
            $code = $_SESSION['github_pending_code'];
            $state = $_SESSION['github_pending_state'];
            unset($_SESSION['github_pending_code'], $_SESSION['github_pending_state']);
            header('Location: api.php?action=github_callback&code=' . urlencode($code) . '&state=' . urlencode($state));
            exit;
        }
        header('Location: index.php');
        exit;
    }
    $error = 'Usuário ou senha inválidos.';
}

if (isLoggedIn()) {
    // Se tem callback pendente, processar
    if ($redirect === 'github_callback' && !empty($_SESSION['github_pending_code'])) {
        $code = $_SESSION['github_pending_code'];
        $state = $_SESSION['github_pending_state'];
        unset($_SESSION['github_pending_code'], $_SESSION['github_pending_state']);
        header('Location: api.php?action=github_callback&code=' . urlencode($code) . '&state=' . urlencode($state));
        exit;
    }
    header('Location: index.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin — Segredo Unlock</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0f172a; color: #e2e8f0; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
        .login-card { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 40px; width: 100%; max-width: 400px; box-shadow: 0 25px 50px rgba(0,0,0,0.5); }
        .login-card h1 { font-size: 24px; margin-bottom: 8px; color: #3b82f6; }
        .login-card p { font-size: 14px; color: #94a3b8; margin-bottom: 24px; }
        label { display: block; font-size: 13px; color: #94a3b8; margin-bottom: 6px; }
        input { width: 100%; padding: 10px 14px; border-radius: 8px; border: 1px solid #334155; background: #0f172a; color: #e2e8f0; font-size: 14px; margin-bottom: 16px; outline: none; }
        input:focus { border-color: #3b82f6; }
        button { width: 100%; padding: 12px; border-radius: 8px; border: none; background: #3b82f6; color: white; font-size: 15px; font-weight: 600; cursor: pointer; }
        button:hover { background: #2563eb; }
        .error { background: #7f1d1d; border: 1px solid #991b1b; color: #fca5a5; padding: 10px 14px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; }
    </style>
</head>
<body>
    <div class="login-card">
        <h1>🔐 Admin Panel</h1>
        <p>Segredo Unlock — Backend Manager</p>
        <?php if ($error): ?>
            <div class="error"><?= htmlspecialchars($error) ?></div>
        <?php endif; ?>
        <form method="POST">
            <?php if ($redirect): ?>
                <input type="hidden" name="redirect" value="<?= htmlspecialchars($redirect) ?>">
            <?php endif; ?>
            <label>Usuário</label>
            <input type="text" name="username" required autofocus>
            <label>Senha</label>
            <input type="password" name="password" required>
            <button type="submit">Entrar</button>
        </form>
    </div>
</body>
</html>
