<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/helpers.php';
requireLogin();

// Load GitHub config
$ghConfig = [];
if (file_exists(GITHUB_CONFIG_FILE)) {
    $ghConfig = json_decode(file_get_contents(GITHUB_CONFIG_FILE), true) ?: [];
}

$githubConnected = !empty($ghConfig['github_token']);
$githubUser = $ghConfig['github_user'] ?? '';
$githubAvatar = $ghConfig['github_avatar'] ?? '';

// Deploy log
$deployLog = '';
if (file_exists(DEPLOY_LOG)) {
    $lines = file(DEPLOY_LOG, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $lines = array_slice($lines, -50);
    $deployLog = implode("\n", $lines);
}

// Environment & Git
$envDiag = getGitEnvironmentDiagnostics();
$deployMode = $ghConfig['deploy_mode'] ?? $envDiag['deploy_mode'];
$gitStatus = '';
$lastCommit = '';
$currentBranch = '';
$repoPath = realpath(REPO_PATH) ?: REPO_PATH;
$isRepoReady = false;

if ($envDiag['is_git_repo']) {
    $isRepoReady = true;
    $r = runCommand(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' log --oneline -5');
    $lastCommit = $r['success'] ? $r['output'] : '';
    $r = runCommand(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' branch --show-current');
    $currentBranch = $r['success'] ? trim($r['output']) : '';
    $r = runCommand(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' status --short');
    $gitStatus = $r['success'] ? ($r['output'] ?: 'Limpo — sem alterações locais') : '';
} elseif ($deployMode === 'zip' && !empty($ghConfig['repo_url'])) {
    $isRepoReady = true;
    $currentBranch = $ghConfig['branch'] ?? 'main';
}

$page = $_GET['page'] ?? 'dashboard';

if ($page === 'logout') {
    logout();
    header('Location: login.php');
    exit;
}

// Last deploy time
$lastDeploy = 'Nenhum';
if (file_exists(DEPLOY_LOG)) {
    $allLines = file(DEPLOY_LOG, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach (array_reverse($allLines) as $line) {
        if (strpos($line, 'SUCCESS') !== false || strpos($line, 'DEPLOY') !== false) {
            if (preg_match('/\[([\d\-\s:]+)\]/', $line, $m)) {
                $lastDeploy = $m[1];
            }
            break;
        }
    }
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin — Segredo Unlock</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

        :root {
            --bg-body: #050a14;
            --bg-sidebar: #0a1122;
            --bg-card: rgba(15, 23, 42, 0.6);
            --bg-input: rgba(15, 23, 42, 0.8);
            --border: rgba(51, 65, 85, 0.4);
            --border-active: #3b82f6;
            --text-primary: #e2e8f0;
            --text-secondary: #94a3b8;
            --text-muted: #64748b;
            --text-dim: #475569;
            --accent: #3b82f6;
            --accent-glow: rgba(59,130,246,0.15);
            --success: #22c55e;
            --warning: #eab308;
            --danger: #ef4444;
            --purple: #8b5cf6;
            --radius: 12px;
            --radius-lg: 16px;
        }

        body {
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            background: var(--bg-body);
            color: var(--text-primary);
            min-height: 100vh;
            -webkit-font-smoothing: antialiased;
        }

        /* ========== LAYOUT ========== */
        .layout {
            display: flex;
            min-height: 100vh;
        }

        /* ========== SIDEBAR ========== */
        .sidebar {
            width: 260px;
            background: var(--bg-sidebar);
            border-right: 1px solid var(--border);
            flex-shrink: 0;
            display: flex;
            flex-direction: column;
            position: sticky;
            top: 0;
            height: 100vh;
            overflow-y: auto;
        }

        .sidebar-brand {
            padding: 24px 20px 20px;
            border-bottom: 1px solid var(--border);
        }
        .sidebar-brand h2 {
            font-size: 16px;
            font-weight: 800;
            letter-spacing: -0.02em;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .sidebar-brand h2 .brand-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--accent);
            box-shadow: 0 0 12px var(--accent-glow);
            display: inline-block;
        }
        .sidebar-brand small {
            color: var(--text-muted);
            font-size: 11px;
            font-weight: 500;
            letter-spacing: 0.04em;
            text-transform: uppercase;
            display: block;
            margin-top: 4px;
        }

        /* User card in sidebar */
        .sidebar-user {
            padding: 16px 16px 12px;
            border-bottom: 1px solid var(--border);
        }
        .sidebar-user-card {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 10px 12px;
            background: rgba(59,130,246,0.06);
            border: 1px solid rgba(59,130,246,0.12);
            border-radius: var(--radius);
        }
        .sidebar-user-card img {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            border: 2px solid rgba(59,130,246,0.3);
        }
        .sidebar-user-card .user-avatar-placeholder {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--accent), var(--purple));
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 13px;
            font-weight: 700;
            color: white;
            flex-shrink: 0;
        }
        .sidebar-user-card .user-info {
            flex: 1;
            min-width: 0;
        }
        .sidebar-user-card .user-name {
            font-size: 13px;
            font-weight: 600;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .sidebar-user-card .user-role {
            font-size: 10px;
            color: var(--accent);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.06em;
        }

        .sidebar-nav {
            flex: 1;
            padding: 12px 12px;
        }
        .nav-section {
            margin-bottom: 20px;
        }
        .nav-label {
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: var(--text-dim);
            padding: 0 12px;
            margin-bottom: 6px;
        }
        .nav-link {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 9px 12px;
            color: var(--text-secondary);
            text-decoration: none;
            font-size: 13px;
            font-weight: 500;
            border-radius: 10px;
            transition: all 0.15s ease;
            margin-bottom: 2px;
        }
        .nav-link:hover {
            background: rgba(59,130,246,0.08);
            color: var(--text-primary);
        }
        .nav-link.active {
            background: rgba(59,130,246,0.12);
            color: var(--accent);
            font-weight: 600;
        }
        .nav-link .nav-icon {
            width: 18px;
            text-align: center;
            font-size: 14px;
        }
        .nav-link .nav-badge {
            margin-left: auto;
            font-size: 10px;
            font-weight: 700;
            padding: 2px 7px;
            border-radius: 20px;
        }
        .nav-badge-green {
            background: rgba(34,197,94,0.15);
            color: var(--success);
        }
        .nav-badge-red {
            background: rgba(239,68,68,0.15);
            color: var(--danger);
        }
        .nav-badge-yellow {
            background: rgba(234,179,8,0.15);
            color: var(--warning);
        }

        .sidebar-footer {
            padding: 12px 16px 16px;
            border-top: 1px solid var(--border);
        }
        .btn-logout {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            width: 100%;
            padding: 9px;
            border-radius: 10px;
            border: 1px solid rgba(239,68,68,0.25);
            background: rgba(239,68,68,0.06);
            color: var(--danger);
            font-size: 13px;
            font-weight: 600;
            font-family: inherit;
            cursor: pointer;
            text-decoration: none;
            transition: all 0.15s;
        }
        .btn-logout:hover {
            background: rgba(239,68,68,0.12);
        }

        /* ========== MAIN CONTENT ========== */
        .main {
            flex: 1;
            padding: 32px 36px;
            overflow-y: auto;
            min-height: 100vh;
        }

        .page-header {
            margin-bottom: 28px;
        }
        .page-header h1 {
            font-size: 24px;
            font-weight: 800;
            letter-spacing: -0.02em;
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .page-header p {
            font-size: 13px;
            color: var(--text-muted);
            margin-top: 4px;
        }

        /* ========== STAT CARDS ========== */
        .stat-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 14px;
            margin-bottom: 28px;
        }
        .stat-card {
            background: var(--bg-card);
            backdrop-filter: blur(12px);
            border: 1px solid var(--border);
            border-radius: var(--radius-lg);
            padding: 20px;
            transition: border-color 0.2s;
        }
        .stat-card:hover {
            border-color: rgba(59,130,246,0.3);
        }
        .stat-label {
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: var(--text-muted);
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .stat-value {
            font-size: 22px;
            font-weight: 800;
            letter-spacing: -0.02em;
        }
        .stat-value.green { color: var(--success); }
        .stat-value.yellow { color: var(--warning); }
        .stat-value.red { color: var(--danger); }
        .stat-value.blue { color: var(--accent); }
        .stat-meta {
            font-size: 11px;
            color: var(--text-muted);
            margin-top: 8px;
        }

        /* ========== CARDS ========== */
        .card {
            background: var(--bg-card);
            backdrop-filter: blur(12px);
            border: 1px solid var(--border);
            border-radius: var(--radius-lg);
            margin-bottom: 16px;
            overflow: hidden;
        }
        .card-header {
            padding: 18px 22px 14px;
            border-bottom: 1px solid var(--border);
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .card-header h3 {
            font-size: 13px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            color: var(--text-secondary);
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .card-body {
            padding: 20px 22px;
        }
        .card-simple {
            background: var(--bg-card);
            backdrop-filter: blur(12px);
            border: 1px solid var(--border);
            border-radius: var(--radius-lg);
            padding: 22px;
            margin-bottom: 16px;
        }
        .card-simple h3 {
            font-size: 13px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            color: var(--text-secondary);
            margin-bottom: 14px;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        /* ========== FORMS ========== */
        .form-group { margin-bottom: 18px; }
        .form-group label {
            display: block;
            font-size: 12px;
            font-weight: 600;
            color: var(--text-secondary);
            margin-bottom: 8px;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }
        .form-group input, .form-group select, .form-group textarea {
            width: 100%;
            padding: 10px 14px;
            border-radius: 10px;
            border: 1px solid var(--border);
            background: var(--bg-input);
            color: var(--text-primary);
            font-size: 13px;
            font-family: inherit;
            outline: none;
            transition: all 0.2s;
        }
        .form-group input:focus, .form-group select:focus {
            border-color: var(--accent);
            box-shadow: 0 0 0 3px var(--accent-glow);
        }
        .form-group small {
            color: var(--text-muted);
            font-size: 11px;
            margin-top: 4px;
            display: block;
        }

        /* ========== BUTTONS ========== */
        .btn {
            padding: 9px 18px;
            border-radius: 10px;
            border: none;
            font-size: 13px;
            font-weight: 600;
            font-family: inherit;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            text-decoration: none;
            transition: all 0.15s;
        }
        .btn-primary { background: var(--accent); color: white; }
        .btn-primary:hover { background: #2563eb; transform: translateY(-1px); box-shadow: 0 4px 16px rgba(59,130,246,0.3); }
        .btn-success { background: var(--success); color: white; }
        .btn-success:hover { background: #16a34a; }
        .btn-danger { background: var(--danger); color: white; }
        .btn-danger:hover { background: #dc2626; }
        .btn-ghost {
            background: rgba(148,163,184,0.08);
            color: var(--text-secondary);
            border: 1px solid var(--border);
        }
        .btn-ghost:hover { background: rgba(148,163,184,0.14); color: var(--text-primary); }
        .btn-github {
            background: #24292f;
            color: white;
            border: 1px solid rgba(255,255,255,0.1);
        }
        .btn-github:hover { background: #32383f; }
        .btn:disabled { opacity: 0.4; cursor: not-allowed; pointer-events: none; }

        /* ========== LOG VIEWER ========== */
        .log-viewer {
            background: rgba(0,0,0,0.3);
            border: 1px solid var(--border);
            border-radius: var(--radius);
            padding: 0;
            font-family: 'SF Mono', 'Cascadia Code', 'Fira Code', 'Consolas', monospace;
            font-size: 11px;
            line-height: 1.6;
            max-height: 460px;
            overflow-y: auto;
            color: var(--text-muted);
        }
        .log-viewer.log-plain {
            padding: 16px;
            white-space: pre-wrap;
            word-break: break-all;
        }
        .log-entry {
            display: flex;
            gap: 0;
            padding: 8px 14px;
            border-bottom: 1px solid rgba(51,65,85,0.15);
            transition: background 0.1s;
            align-items: flex-start;
        }
        .log-entry:last-child { border-bottom: none; }
        .log-entry:hover { background: rgba(255,255,255,0.02); }
        .log-entry.log-success { border-left: 3px solid var(--success); }
        .log-entry.log-error { border-left: 3px solid var(--danger); }
        .log-entry.log-warning { border-left: 3px solid var(--warning); }
        .log-entry.log-info { border-left: 3px solid var(--accent); }
        .log-entry.log-deploy { border-left: 3px solid var(--purple); }
        .log-entry.log-neutral { border-left: 3px solid transparent; }
        .log-timestamp {
            color: var(--text-dim);
            font-size: 10px;
            white-space: nowrap;
            min-width: 130px;
            padding-top: 1px;
            flex-shrink: 0;
        }
        .log-tag {
            font-size: 9px;
            font-weight: 700;
            padding: 1px 6px;
            border-radius: 4px;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            white-space: nowrap;
            margin-right: 10px;
            flex-shrink: 0;
            margin-top: 1px;
        }
        .log-tag-success { background: rgba(34,197,94,0.12); color: var(--success); }
        .log-tag-error { background: rgba(239,68,68,0.12); color: var(--danger); }
        .log-tag-warning { background: rgba(234,179,8,0.12); color: var(--warning); }
        .log-tag-deploy { background: rgba(139,92,246,0.12); color: var(--purple); }
        .log-tag-cmd { background: rgba(59,130,246,0.12); color: var(--accent); }
        .log-tag-info { background: rgba(148,163,184,0.1); color: var(--text-secondary); }
        .log-msg {
            flex: 1;
            word-break: break-word;
            color: var(--text-secondary);
            line-height: 1.5;
        }
        .log-msg strong { color: var(--text-primary); font-weight: 600; }
        .log-entry.log-success .log-msg { color: var(--success); }
        .log-entry.log-error .log-msg { color: #fca5a5; }
        /* Responsive log */
        @media (max-width: 768px) {
            .log-entry { flex-direction: column; gap: 4px; }
            .log-timestamp { min-width: unset; }
        }
        .log-viewer .success { color: var(--success); }
        .log-viewer .error { color: var(--danger); }
        .log-viewer .warning { color: var(--warning); }

        /* ========== BADGES ========== */
        .badge {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 4px 10px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 600;
        }
        .badge-green { background: rgba(34,197,94,0.1); color: var(--success); border: 1px solid rgba(34,197,94,0.2); }
        .badge-red { background: rgba(239,68,68,0.1); color: var(--danger); border: 1px solid rgba(239,68,68,0.2); }
        .badge-yellow { background: rgba(234,179,8,0.1); color: var(--warning); border: 1px solid rgba(234,179,8,0.2); }
        .badge-blue { background: rgba(59,130,246,0.1); color: var(--accent); border: 1px solid rgba(59,130,246,0.2); }

        /* ========== ALERTS ========== */
        .alert {
            padding: 14px 18px;
            border-radius: var(--radius);
            margin-bottom: 16px;
            font-size: 13px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .alert-info { background: rgba(59,130,246,0.08); border: 1px solid rgba(59,130,246,0.2); color: #93c5fd; }
        .alert-success { background: rgba(34,197,94,0.08); border: 1px solid rgba(34,197,94,0.2); color: #86efac; }
        .alert-error { background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.2); color: #fca5a5; }

        /* ========== GITHUB USER CARD ========== */
        .gh-user {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 14px 16px;
            background: rgba(0,0,0,0.2);
            border-radius: var(--radius);
            margin-bottom: 16px;
            border: 1px solid var(--border);
        }
        .gh-user img { width: 40px; height: 40px; border-radius: 50%; border: 2px solid rgba(59,130,246,0.3); }
        .gh-user .info { flex: 1; }
        .gh-user .info strong { display: block; font-size: 14px; }
        .gh-user .info small { color: var(--text-muted); font-size: 12px; }

        /* ========== REPO LIST ========== */
        .repo-list {
            max-height: 300px;
            overflow-y: auto;
            border: 1px solid var(--border);
            border-radius: var(--radius);
        }
        .repo-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 11px 14px;
            border-bottom: 1px solid rgba(51,65,85,0.3);
            cursor: pointer;
            transition: background 0.15s;
        }
        .repo-item:hover { background: rgba(59,130,246,0.06); }
        .repo-item:last-child { border-bottom: none; }
        .repo-item .repo-name { font-size: 13px; font-weight: 600; }
        .repo-item .repo-meta { font-size: 11px; color: var(--text-muted); }
        .repo-item .repo-private {
            font-size: 10px;
            padding: 2px 7px;
            border-radius: 10px;
            background: rgba(234,179,8,0.1);
            color: var(--warning);
            border: 1px solid rgba(234,179,8,0.2);
        }

        /* ========== DEPLOY GRID ========== */
        .deploy-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 14px;
            margin-bottom: 20px;
        }

        /* ========== STEPS ========== */
        .step-header {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 16px;
        }
        .step-number {
            width: 28px;
            height: 28px;
            border-radius: 8px;
            background: rgba(59,130,246,0.12);
            color: var(--accent);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 13px;
            font-weight: 800;
        }
        .step-title {
            font-size: 14px;
            font-weight: 700;
        }

        /* ========== HOW-TO LIST ========== */
        .how-list {
            padding-left: 20px;
            line-height: 2.2;
            color: var(--text-secondary);
            font-size: 13px;
        }
        .how-list code {
            background: rgba(0,0,0,0.3);
            padding: 2px 8px;
            border-radius: 6px;
            font-size: 12px;
            font-family: 'SF Mono', monospace;
        }

        /* ========== RESPONSIVE ========== */
        @media (max-width: 768px) {
            .layout { flex-direction: column; }
            .sidebar {
                width: 100%;
                height: auto;
                position: relative;
                border-right: none;
                border-bottom: 1px solid var(--border);
            }
            .sidebar-nav {
                display: flex;
                overflow-x: auto;
                padding: 8px 12px;
                gap: 4px;
            }
            .nav-section { margin-bottom: 0; display: flex; gap: 4px; }
            .nav-label { display: none; }
            .nav-link { white-space: nowrap; padding: 8px 12px; }
            .sidebar-brand { padding: 16px 20px 12px; }
            .sidebar-user { display: none; }
            .sidebar-footer { display: none; }
            .main { padding: 20px 16px; }
            .stat-grid { grid-template-columns: repeat(2, 1fr); }
            .page-header h1 { font-size: 20px; }
        }

        /* Subtle ambient glow */
        .main::before {
            content: '';
            position: fixed;
            top: 0;
            right: 0;
            width: 50%;
            height: 50%;
            background: radial-gradient(circle at top right, rgba(59,130,246,0.04) 0%, transparent 60%);
            pointer-events: none;
            z-index: -1;
        }

        .btn-group {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        }
    </style>
</head>
<body>
    <div class="layout">
        <!-- ===== SIDEBAR ===== -->
        <div class="sidebar">
            <div class="sidebar-brand">
                <h2><span class="brand-dot"></span> Segredo Unlock</h2>
                <small>Backend Admin</small>
            </div>

            <!-- User info -->
            <div class="sidebar-user">
                <div class="sidebar-user-card">
                    <?php if ($githubAvatar): ?>
                        <img src="<?= htmlspecialchars($githubAvatar) ?>" alt="avatar">
                    <?php else: ?>
                        <div class="user-avatar-placeholder">A</div>
                    <?php endif; ?>
                    <div class="user-info">
                        <div class="user-name"><?= $githubUser ? '@' . htmlspecialchars($githubUser) : 'Admin' ?></div>
                        <div class="user-role">Administrador</div>
                    </div>
                </div>
            </div>

            <div class="sidebar-nav">
                <div class="nav-section">
                    <div class="nav-label">Principal</div>
                    <a href="?page=dashboard" class="nav-link <?= $page === 'dashboard' ? 'active' : '' ?>">
                        <span class="nav-icon">📊</span> Dashboard
                    </a>
                </div>
                <div class="nav-section">
                    <div class="nav-label">Integrações</div>
                    <a href="?page=github" class="nav-link <?= $page === 'github' ? 'active' : '' ?>">
                        <span class="nav-icon">🔗</span> GitHub
                        <span class="nav-badge <?= $githubConnected ? 'nav-badge-green' : 'nav-badge-red' ?>"><?= $githubConnected ? '●' : '○' ?></span>
                    </a>
                </div>
                <div class="nav-section">
                    <div class="nav-label">Deploy</div>
                    <a href="?page=deploy" class="nav-link <?= $page === 'deploy' ? 'active' : '' ?>">
                        <span class="nav-icon">🚀</span> Deploy
                    </a>
                    <a href="?page=logs" class="nav-link <?= $page === 'logs' ? 'active' : '' ?>">
                        <span class="nav-icon">📋</span> Logs
                    </a>
                </div>
                <div class="nav-section">
                    <div class="nav-label">Sistema</div>
                    <a href="?page=env" class="nav-link <?= $page === 'env' ? 'active' : '' ?>">
                        <span class="nav-icon">⚙️</span> Ambiente
                    </a>
                </div>
            </div>

            <div class="sidebar-footer">
                <a href="?page=logout" class="btn-logout">🚪 Sair</a>
            </div>
        </div>

        <!-- ===== MAIN CONTENT ===== -->
        <div class="main">

            <!-- ======== DASHBOARD ======== -->
            <?php if ($page === 'dashboard'): ?>
                <div class="page-header">
                    <h1>📊 Dashboard</h1>
                    <p>Visão geral do sistema e status dos serviços</p>
                </div>

                <div class="stat-grid">
                    <div class="stat-card">
                        <div class="stat-label">🔗 GitHub OAuth</div>
                        <div class="stat-value <?= $githubConnected ? 'green' : 'red' ?>">
                            <?= $githubConnected ? '● Conectado' : '● Desconectado' ?>
                        </div>
                        <?php if ($githubUser): ?>
                            <div class="stat-meta">@<?= htmlspecialchars($githubUser) ?></div>
                        <?php endif; ?>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">📦 Repositório</div>
                        <div class="stat-value <?= $isRepoReady ? 'green' : 'red' ?>">
                            <?= $isRepoReady ? '● Sincronizado' : '● Não vinculado' ?>
                        </div>
                        <?php if ($currentBranch): ?>
                            <div class="stat-meta">Branch: <?= htmlspecialchars($currentBranch) ?> · Modo: <?= htmlspecialchars($deployMode) ?></div>
                        <?php endif; ?>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">🖥️ Ambiente</div>
                        <div class="stat-value <?= $envDiag['git_available'] ? 'green' : ($envDiag['curl_available'] ? 'yellow' : 'red') ?>">
                            <?php if ($envDiag['git_available']): ?>● Git OK
                            <?php elseif ($envDiag['curl_available']): ?>● ZIP Mode
                            <?php else: ?>● Indisponível
                            <?php endif; ?>
                        </div>
                        <div class="stat-meta">
                            exec: <?= $envDiag['exec_available'] ? '✅' : '❌' ?>
                            · curl: <?= $envDiag['curl_available'] ? '✅' : '❌' ?>
                            · zip: <?= $envDiag['zip_available'] ? '✅' : '❌' ?>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">🔔 Webhook</div>
                        <div class="stat-value <?= !empty($ghConfig['webhook_secret']) ? 'green' : 'yellow' ?>">
                            <?= !empty($ghConfig['webhook_secret']) ? '● Ativo' : '● Pendente' ?>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">🚀 Último Deploy</div>
                        <div class="stat-value blue"><?= htmlspecialchars($lastDeploy) ?></div>
                    </div>
                </div>

                <?php if ($lastCommit): ?>
                <div class="card-simple">
                    <h3>📝 Últimos Commits</h3>
                    <div class="log-viewer"><?= htmlspecialchars($lastCommit) ?></div>
                </div>
                <?php endif; ?>

                <div class="card-simple">
                    <h3>📂 Status do Repositório</h3>
                    <div class="log-viewer"><?= htmlspecialchars($gitStatus ?: 'Nenhuma informação disponível') ?></div>
                </div>

            <!-- ======== GITHUB ======== -->
            <?php elseif ($page === 'github'): ?>
                <div class="page-header">
                    <h1>🔗 GitHub</h1>
                    <p>Conecte e gerencie seu repositório para deploy automático</p>
                </div>

                <?php if (isset($_GET['oauth_ok'])): ?>
                    <div class="alert alert-success">✅ GitHub conectado com sucesso como @<?= htmlspecialchars($githubUser) ?>!</div>
                <?php endif; ?>
                <?php if (isset($_GET['disconnected'])): ?>
                    <div class="alert alert-info">ℹ️ GitHub desconectado.</div>
                <?php endif; ?>
                <?php if (isset($_GET['saved'])): ?>
                    <div class="alert alert-success">✅ Configuração salva!</div>
                <?php endif; ?>
                <?php if (isset($_GET['connected'])): ?>
                    <div class="alert alert-success">✅ Repositório sincronizado com sucesso!</div>
                <?php endif; ?>
                <?php if (isset($_GET['connect_error'])): ?>
                    <div class="alert alert-error">❌ <?= htmlspecialchars(urldecode($_GET['connect_error'])) ?></div>
                <?php endif; ?>

                <!-- Step 1: GitHub Account -->
                <div class="card">
                    <div class="card-body">
                        <div class="step-header">
                            <div class="step-number">1</div>
                            <div class="step-title">Conta GitHub</div>
                        </div>

                        <?php if ($githubConnected): ?>
                            <div class="gh-user">
                                <?php if ($githubAvatar): ?>
                                    <img src="<?= htmlspecialchars($githubAvatar) ?>" alt="avatar">
                                <?php endif; ?>
                                <div class="info">
                                    <strong>@<?= htmlspecialchars($githubUser) ?></strong>
                                    <small>Conectado em <?= htmlspecialchars($ghConfig['github_connected_at'] ?? '') ?></small>
                                </div>
                                <span class="badge badge-green">● Conectado</span>
                            </div>
                            <div class="btn-group">
                                <a href="api.php?action=github_auth" class="btn btn-github">🔄 Reconectar</a>
                                <a href="api.php?action=github_disconnect" class="btn btn-danger" onclick="return confirm('Desconectar GitHub?')">✂️ Desconectar</a>
                            </div>
                        <?php else: ?>
                            <p style="color:var(--text-secondary);font-size:13px;margin-bottom:16px">
                                Conecte sua conta GitHub para listar repositórios e sincronizar automaticamente.
                            </p>
                            <?php if (empty(GITHUB_CLIENT_ID)): ?>
                                <div class="alert alert-error">
                                    ⚠️ <strong>GITHUB_CLIENT_ID</strong> não configurado.
                                    Defina a variável de ambiente no servidor.
                                </div>
                            <?php else: ?>
                                <a href="api.php?action=github_auth" class="btn btn-github" style="font-size:14px;padding:12px 24px">
                                    <svg width="18" height="18" viewBox="0 0 16 16" fill="white"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
                                    Conectar com GitHub
                                </a>
                            <?php endif; ?>
                        <?php endif; ?>
                    </div>
                </div>

                <!-- Step 2: Select Repo -->
                <div class="card">
                    <div class="card-body">
                        <div class="step-header">
                            <div class="step-number">2</div>
                            <div class="step-title">Selecionar Repositório</div>
                        </div>

                        <?php if (!$githubConnected): ?>
                            <p style="color:var(--text-muted);font-size:13px">Conecte o GitHub primeiro (passo 1).</p>
                        <?php else: ?>
                            <?php if ($isRepoReady): ?>
                                <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap">
                                    <span class="badge badge-green">● Sincronizado (<?= htmlspecialchars($deployMode) ?>)</span>
                                    <span style="color:var(--text-secondary);font-size:12px">
                                        <?= htmlspecialchars($ghConfig['repo_url'] ?? '') ?> — branch: <strong><?= htmlspecialchars($currentBranch ?: ($ghConfig['branch'] ?? 'main')) ?></strong>
                                    </span>
                                </div>
                                <?php if ($lastCommit): ?>
                                <div style="margin-bottom:14px">
                                    <small style="color:var(--text-muted);font-size:11px">Último commit:</small>
                                    <div class="log-viewer" style="max-height:50px;margin-top:4px"><?= htmlspecialchars(explode("\n", $lastCommit)[0]) ?></div>
                                </div>
                                <?php endif; ?>
                            <?php endif; ?>

                            <div style="margin-bottom:14px">
                                <button class="btn btn-ghost" onclick="loadRepos()" id="btn-load-repos">📂 Listar Meus Repositórios</button>
                            </div>

                            <div id="repos-container" style="display:none">
                                <div id="repos-loading" style="color:var(--text-muted);font-size:13px;padding:12px">⏳ Carregando...</div>
                                <div id="repos-list" class="repo-list" style="display:none"></div>
                            </div>

                            <form method="POST" action="api.php?action=connect_repo" id="connect-form" style="margin-top:16px;display:<?= $isRepoReady ? 'none' : 'block' ?>">
                                <div class="form-group">
                                    <label>URL do Repositório (HTTPS)</label>
                                    <input type="text" name="repo_url" id="repo_url" value="<?= htmlspecialchars($ghConfig['repo_url'] ?? '') ?>" placeholder="https://github.com/usuario/repo.git">
                                    <small>Selecione da lista acima ou cole manualmente</small>
                                </div>
                                <div class="form-group">
                                    <label>Branch</label>
                                    <input type="text" name="branch" id="repo_branch" value="<?= htmlspecialchars($ghConfig['branch'] ?? 'main') ?>" placeholder="main">
                                </div>
                                <button type="submit" class="btn btn-success" id="btn-connect">🔗 Conectar e Sincronizar</button>
                            </form>

                            <?php if ($isRepoReady): ?>
                                <button class="btn btn-ghost" style="margin-top:10px" onclick="document.getElementById('connect-form').style.display='block'">🔄 Trocar Repositório</button>
                            <?php endif; ?>
                        <?php endif; ?>
                    </div>
                </div>

                <!-- Step 3: Webhook -->
                <div class="card">
                    <div class="card-body">
                        <div class="step-header">
                            <div class="step-number">3</div>
                            <div class="step-title">Webhook (Deploy Automático)</div>
                        </div>
                        <form method="POST" action="api.php?action=save_github">
                            <div class="form-group">
                                <label>Webhook Secret</label>
                                <input type="text" name="webhook_secret" value="<?= htmlspecialchars($ghConfig['webhook_secret'] ?? '') ?>" placeholder="Crie um secret seguro">
                                <small>Mesmo valor que você configura no GitHub → Settings → Webhooks → Secret</small>
                            </div>
                            <button type="submit" class="btn btn-primary">💾 Salvar</button>
                        </form>
                    </div>
                </div>

                <div class="card-simple">
                    <h3>📖 Como Configurar o Webhook</h3>
                    <ol class="how-list">
                        <li>Vá no GitHub → Seu repositório → <strong>Settings → Webhooks</strong></li>
                        <li>Clique em <strong>Add webhook</strong></li>
                        <li>Payload URL: <code>https://api.segredounlock.com/php-backend/deploy/webhook.php</code></li>
                        <li>Content type: <code>application/json</code></li>
                        <li>Secret: <strong>Mesmo valor salvo acima</strong></li>
                        <li>Events: <strong>Just the push event</strong></li>
                    </ol>
                </div>

            <!-- ======== DEPLOY ======== -->
            <?php elseif ($page === 'deploy'): ?>
                <div class="page-header">
                    <h1>🚀 Deploy</h1>
                    <p>Gerencie deploys manuais e force pulls do GitHub</p>
                </div>

                <div id="deploy-result"></div>

                <div class="deploy-grid">
                    <div class="card-simple">
                        <h3>📥 Deploy Manual</h3>
                        <p style="color:var(--text-secondary);font-size:13px;margin-bottom:16px">
                            Puxa as últimas alterações do GitHub e atualiza o servidor.
                        </p>
                        <button class="btn btn-success" onclick="manualDeploy()" id="btn-deploy" style="width:100%">
                            🚀 Fazer Deploy Agora
                        </button>
                    </div>
                    <div class="card-simple">
                        <h3>⚠️ Force Pull</h3>
                        <p style="color:var(--text-secondary);font-size:13px;margin-bottom:16px">
                            Descarta alterações locais e força sincronização com o GitHub.
                        </p>
                        <button class="btn btn-danger" onclick="forceDeploy()" id="btn-force" style="width:100%">
                            ⚠️ Force Pull
                        </button>
                    </div>
                </div>

                <?php if ($lastCommit): ?>
                <div class="card-simple">
                    <h3>📝 Commits no Servidor</h3>
                    <div class="log-viewer"><?= htmlspecialchars($lastCommit) ?></div>
                </div>
                <?php endif; ?>

            <!-- ======== LOGS ======== -->
            <?php elseif ($page === 'logs'): ?>
                <div class="page-header">
                    <h1>📋 Logs de Deploy</h1>
                    <p>Histórico de ações e deploy do sistema</p>
                </div>

                <div class="btn-group" style="margin-bottom:20px">
                    <button class="btn btn-ghost" onclick="refreshLogs()">🔄 Atualizar</button>
                    <button class="btn btn-danger" onclick="clearLogs()">🗑️ Limpar Logs</button>
                </div>

                <div class="card-simple">
                    <h3>📄 Últimas 50 Entradas</h3>
                    <div class="log-viewer" id="log-content"><?php
                        $lines = explode("\n", $deployLog);
                        foreach ($lines as $line) {
                            $class = '';
                            if (strpos($line, 'SUCCESS') !== false) $class = 'success';
                            elseif (strpos($line, 'ERROR') !== false || strpos($line, 'FAILED') !== false) $class = 'error';
                            elseif (strpos($line, 'SKIP') !== false) $class = 'warning';
                            echo '<span class="' . $class . '">' . htmlspecialchars($line) . '</span>' . "\n";
                        }
                    ?></div>
                </div>

            <!-- ======== AMBIENTE ======== -->
            <?php elseif ($page === 'env'): ?>
                <div class="page-header">
                    <h1>⚙️ Ambiente</h1>
                    <p>Diagnóstico do servidor e variáveis de ambiente</p>
                </div>

                <div class="stat-grid">
                    <div class="stat-card">
                        <div class="stat-label">PHP</div>
                        <div class="stat-value blue"><?= phpversion() ?></div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Git</div>
                        <div class="stat-value <?= $envDiag['git_available'] ? 'green' : 'red' ?>">
                            <?= $envDiag['git_available'] ? htmlspecialchars($envDiag['git_version']) : 'Indisponível' ?>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Modo de Deploy</div>
                        <div class="stat-value blue"><?= htmlspecialchars(ucfirst($deployMode)) ?></div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Servidor</div>
                        <div class="stat-value blue"><?= htmlspecialchars(php_uname('s') . ' ' . php_uname('m')) ?></div>
                    </div>
                </div>

                <div class="card-simple">
                    <h3>🔍 Diagnóstico Completo</h3>
                    <div class="log-viewer"><?php
                        $checks = [
                            'exec()' => canExec() ? '✅ Disponível' : '❌ Bloqueado',
                            'shell_exec()' => canShellExec() ? '✅ Disponível' : '❌ Bloqueado',
                            'curl' => function_exists('curl_init') ? '✅ Disponível' : '❌ Não instalado',
                            'ZipArchive' => class_exists('ZipArchive') ? '✅ Disponível' : '❌ Não instalado',
                            'Git Binary' => $envDiag['git_available'] ? '✅ ' . $envDiag['git_version'] : '❌ Não encontrado',
                            'REPO_PATH' => htmlspecialchars($repoPath),
                            'Repo Exists' => is_dir($repoPath) ? '✅ Sim' : '❌ Não',
                            '.git dir' => is_dir($repoPath . '/.git') ? '✅ Existe' : '❌ Não',
                            'Git Repo Valid' => $envDiag['is_git_repo'] ? '✅ Sim' : '❌ Não',
                            'Deploy Mode' => htmlspecialchars($deployMode),
                            'Disabled Functions' => htmlspecialchars($envDiag['disabled_functions']),
                            'ADMIN_USER set' => ADMIN_USER ? '✅ Sim' : '❌ Não',
                            'ADMIN_PASS_HASH set' => ADMIN_PASS_HASH ? '✅ Sim' : '❌ Não',
                            'GITHUB_CLIENT_ID set' => GITHUB_CLIENT_ID ? '✅ Sim' : '❌ Não',
                            'GITHUB_CLIENT_SECRET set' => GITHUB_CLIENT_SECRET ? '✅ Configurado' : '❌ Não',
                        ];
                        foreach ($checks as $key => $val) {
                            echo str_pad($key, 24) . ': ' . $val . "\n";
                        }
                    ?></div>
                </div>

            <?php endif; ?>
        </div>
    </div>

    <script>
    function manualDeploy() {
        if (!confirm('Deseja fazer deploy agora?')) return;
        doDeploy('pull');
    }

    function forceDeploy() {
        if (!confirm('⚠️ ATENÇÃO: Isto vai descartar alterações locais e forçar sincronização. Continuar?')) return;
        doDeploy('force');
    }

    function doDeploy(type) {
        var btn = document.getElementById(type === 'force' ? 'btn-force' : 'btn-deploy');
        var result = document.getElementById('deploy-result');
        var originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = '⏳ Executando...';
        result.innerHTML = '<div class="alert alert-info">⏳ Executando deploy...</div>';

        fetch('api.php?action=deploy&type=' + type)
            .then(function(r) { return r.json(); })
            .then(function(data) {
                btn.disabled = false;
                btn.textContent = originalText;
                if (data.success) {
                    result.innerHTML = '<div class="alert alert-success">✅ ' + data.message + '</div>';
                } else {
                    result.innerHTML = '<div class="alert alert-error">❌ ' + data.message + '</div>';
                }
            })
            .catch(function() {
                btn.disabled = false;
                btn.textContent = originalText;
                result.innerHTML = '<div class="alert alert-error">❌ Erro de conexão</div>';
            });
    }

    function refreshLogs() {
        fetch('api.php?action=logs')
            .then(function(r) { return r.json(); })
            .then(function(data) {
                document.getElementById('log-content').innerHTML = data.html;
            });
    }

    function clearLogs() {
        if (!confirm('Limpar todos os logs?')) return;
        fetch('api.php?action=clear_logs')
            .then(function(r) { return r.json(); })
            .then(function() {
                document.getElementById('log-content').innerHTML = '<span class="success">Logs limpos.</span>';
            });
    }

    function loadRepos() {
        var container = document.getElementById('repos-container');
        var loading = document.getElementById('repos-loading');
        var list = document.getElementById('repos-list');
        var btn = document.getElementById('btn-load-repos');

        container.style.display = 'block';
        loading.style.display = 'block';
        list.style.display = 'none';
        btn.disabled = true;
        btn.textContent = '⏳ Carregando...';

        fetch('api.php?action=github_repos')
            .then(function(r) { return r.json(); })
            .then(function(data) {
                btn.disabled = false;
                btn.textContent = '📂 Listar Meus Repositórios';
                loading.style.display = 'none';

                if (data.error) {
                    list.innerHTML = '<div style="padding:12px;color:var(--danger)">' + data.error + '</div>';
                    list.style.display = 'block';
                    return;
                }

                var html = '';
                (data.repos || []).forEach(function(repo) {
                    html += '<div class="repo-item" onclick="selectRepo(\'' + repo.clone_url.replace(/'/g, "\\'") + '\', \'' + repo.default_branch + '\')">';
                    html += '<div>';
                    html += '<div class="repo-name">' + repo.full_name + '</div>';
                    html += '<div class="repo-meta">Branch: ' + repo.default_branch + '</div>';
                    html += '</div>';
                    if (repo['private']) {
                        html += '<span class="repo-private">🔒 Privado</span>';
                    }
                    html += '</div>';
                });

                if (!html) html = '<div style="padding:12px;color:var(--text-muted)">Nenhum repositório encontrado.</div>';

                list.innerHTML = html;
                list.style.display = 'block';
            })
            .catch(function() {
                btn.disabled = false;
                btn.textContent = '📂 Listar Meus Repositórios';
                loading.style.display = 'none';
                list.innerHTML = '<div style="padding:12px;color:var(--danger)">Erro ao carregar repositórios.</div>';
                list.style.display = 'block';
            });
    }

    function selectRepo(cloneUrl, branch) {
        document.getElementById('repo_url').value = cloneUrl;
        document.getElementById('repo_branch').value = branch;
        document.getElementById('connect-form').style.display = 'block';
        document.getElementById('repos-container').style.display = 'none';
        document.getElementById('connect-form').scrollIntoView({ behavior: 'smooth' });
    }
    </script>
</body>
</html>