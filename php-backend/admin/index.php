<?php
require_once __DIR__ . '/auth.php';
requireLogin();

// Load GitHub config
$ghConfig = [];
if (file_exists(GITHUB_CONFIG_FILE)) {
    $ghConfig = json_decode(file_get_contents(GITHUB_CONFIG_FILE), true) ?: [];
}

// Load deploy log (últimas 50 linhas)
$deployLog = '';
if (file_exists(DEPLOY_LOG)) {
    $lines = file(DEPLOY_LOG, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $lines = array_slice($lines, -50);
    $deployLog = implode("\n", $lines);
}

// Git status
$gitStatus = '';
$lastCommit = '';
$currentBranch = '';
$repoPath = realpath(REPO_PATH);
if ($repoPath && is_dir($repoPath . '/.git')) {
    exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' log --oneline -5 2>&1', $logLines);
    $lastCommit = implode("\n", $logLines);
    exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' branch --show-current 2>&1', $branchLines);
    $currentBranch = trim(implode('', $branchLines));
    exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' status --short 2>&1', $statusLines);
    $gitStatus = implode("\n", $statusLines) ?: 'Limpo — sem alterações locais';
}

$page = $_GET['page'] ?? 'dashboard';

// Logout
if ($page === 'logout') {
    logout();
    header('Location: login.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Panel — Segredo Unlock</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0f172a; color: #e2e8f0; min-height: 100vh; }
        .layout { display: flex; min-height: 100vh; }
        
        /* Sidebar */
        .sidebar { width: 240px; background: #1e293b; border-right: 1px solid #334155; padding: 20px 0; flex-shrink: 0; }
        .sidebar .logo { padding: 0 20px 20px; border-bottom: 1px solid #334155; margin-bottom: 12px; }
        .sidebar .logo h2 { font-size: 18px; color: #3b82f6; }
        .sidebar .logo small { color: #64748b; font-size: 12px; }
        .sidebar nav a { display: flex; align-items: center; gap: 10px; padding: 10px 20px; color: #94a3b8; text-decoration: none; font-size: 14px; transition: all 0.2s; }
        .sidebar nav a:hover, .sidebar nav a.active { background: #334155; color: #e2e8f0; }
        .sidebar nav a.active { border-right: 3px solid #3b82f6; }
        .sidebar nav .sep { height: 1px; background: #334155; margin: 12px 20px; }
        
        /* Main */
        .main { flex: 1; padding: 30px; overflow-y: auto; }
        .main h1 { font-size: 22px; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; }
        
        /* Cards */
        .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 24px; }
        .card { background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 20px; }
        .card h3 { font-size: 14px; color: #94a3b8; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
        .card .value { font-size: 24px; font-weight: 700; }
        .card .value.green { color: #22c55e; }
        .card .value.yellow { color: #eab308; }
        .card .value.red { color: #ef4444; }
        .card .value.blue { color: #3b82f6; }
        
        /* Forms */
        .form-group { margin-bottom: 16px; }
        .form-group label { display: block; font-size: 13px; color: #94a3b8; margin-bottom: 6px; }
        .form-group input, .form-group select { width: 100%; padding: 10px 14px; border-radius: 8px; border: 1px solid #334155; background: #0f172a; color: #e2e8f0; font-size: 14px; outline: none; }
        .form-group input:focus { border-color: #3b82f6; }
        .form-group small { color: #64748b; font-size: 12px; margin-top: 4px; display: block; }
        
        /* Buttons */
        .btn { padding: 10px 20px; border-radius: 8px; border: none; font-size: 14px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        .btn-primary { background: #3b82f6; color: white; }
        .btn-primary:hover { background: #2563eb; }
        .btn-success { background: #22c55e; color: white; }
        .btn-success:hover { background: #16a34a; }
        .btn-danger { background: #ef4444; color: white; }
        .btn-danger:hover { background: #dc2626; }
        .btn-secondary { background: #334155; color: #e2e8f0; }
        .btn-secondary:hover { background: #475569; }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; }
        
        /* Log viewer */
        .log-viewer { background: #0f172a; border: 1px solid #334155; border-radius: 10px; padding: 16px; font-family: 'Courier New', monospace; font-size: 12px; line-height: 1.6; max-height: 400px; overflow-y: auto; white-space: pre-wrap; word-break: break-all; color: #94a3b8; }
        .log-viewer .success { color: #22c55e; }
        .log-viewer .error { color: #ef4444; }
        .log-viewer .warning { color: #eab308; }
        
        /* Status badge */
        .badge { display: inline-block; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        .badge-green { background: #052e16; color: #22c55e; border: 1px solid #166534; }
        .badge-red { background: #450a0a; color: #ef4444; border: 1px solid #7f1d1d; }
        .badge-yellow { background: #422006; color: #eab308; border: 1px solid #854d0e; }
        
        /* Alert */
        .alert { padding: 14px 18px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; }
        .alert-info { background: #0c2d48; border: 1px solid #1e40af; color: #93c5fd; }
        .alert-success { background: #052e16; border: 1px solid #166534; color: #86efac; }
        .alert-error { background: #450a0a; border: 1px solid #7f1d1d; color: #fca5a5; }

        /* Responsive */
        @media (max-width: 768px) {
            .layout { flex-direction: column; }
            .sidebar { width: 100%; }
            .sidebar nav { display: flex; overflow-x: auto; }
            .sidebar nav a { white-space: nowrap; }
            .sidebar nav .sep { display: none; }
        }
    </style>
</head>
<body>
    <div class="layout">
        <div class="sidebar">
            <div class="logo">
                <h2>🔧 Admin</h2>
                <small>Segredo Unlock Backend</small>
            </div>
            <nav>
                <a href="?page=dashboard" class="<?= $page === 'dashboard' ? 'active' : '' ?>">📊 Dashboard</a>
                <a href="?page=github" class="<?= $page === 'github' ? 'active' : '' ?>">🔗 GitHub</a>
                <a href="?page=deploy" class="<?= $page === 'deploy' ? 'active' : '' ?>">🚀 Deploy</a>
                <a href="?page=logs" class="<?= $page === 'logs' ? 'active' : '' ?>">📋 Logs</a>
                <div class="sep"></div>
                <a href="?page=logout">🚪 Sair</a>
            </nav>
        </div>
        
        <div class="main">
            <?php if ($page === 'dashboard'): ?>
                <h1>📊 Dashboard</h1>
                <div class="cards">
                    <div class="card">
                        <h3>Status Git</h3>
                        <div class="value <?= $currentBranch ? 'green' : 'red' ?>">
                            <?= $currentBranch ? '● Conectado' : '● Desconectado' ?>
                        </div>
                        <?php if ($currentBranch): ?>
                            <small style="color:#64748b;margin-top:8px;display:block">Branch: <?= htmlspecialchars($currentBranch) ?></small>
                        <?php endif; ?>
                    </div>
                    <div class="card">
                        <h3>Webhook GitHub</h3>
                        <div class="value <?= !empty($ghConfig['webhook_secret']) ? 'green' : 'yellow' ?>">
                            <?= !empty($ghConfig['webhook_secret']) ? '● Configurado' : '● Pendente' ?>
                        </div>
                    </div>
                    <div class="card">
                        <h3>Último Deploy</h3>
                        <?php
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
                        <div class="value blue"><?= htmlspecialchars($lastDeploy) ?></div>
                    </div>
                </div>
                
                <?php if ($lastCommit): ?>
                <div class="card" style="margin-bottom:16px">
                    <h3>Últimos Commits</h3>
                    <div class="log-viewer"><?= htmlspecialchars($lastCommit) ?></div>
                </div>
                <?php endif; ?>
                
                <div class="card">
                    <h3>Status do Repositório</h3>
                    <div class="log-viewer"><?= htmlspecialchars($gitStatus) ?></div>
                </div>

            <?php elseif ($page === 'github'): ?>
                <h1>🔗 Configuração GitHub</h1>
                
                <?php if (isset($_GET['saved'])): ?>
                    <div class="alert alert-success">✅ Configuração salva com sucesso!</div>
                <?php endif; ?>
                <?php if (isset($_GET['connected'])): ?>
                    <div class="alert alert-success">✅ Repositório conectado com sucesso!</div>
                <?php elseif (isset($_GET['connect_error'])): ?>
                    <div class="alert alert-error">❌ <?= htmlspecialchars(urldecode($_GET['connect_error'])) ?></div>
                <?php endif; ?>

                <!-- Conexão ao Repositório -->
                <div class="card" style="margin-bottom:16px">
                    <h3>🔌 Conectar Repositório</h3>
                    <?php
                    $isConnected = $repoPath && is_dir($repoPath . '/.git');
                    ?>
                    <?php if ($isConnected): ?>
                        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
                            <span class="badge badge-green">● Conectado</span>
                            <span style="color:#94a3b8;font-size:13px">Branch: <strong><?= htmlspecialchars($currentBranch ?: 'main') ?></strong></span>
                        </div>
                        <?php if ($lastCommit): ?>
                        <div style="margin-bottom:12px">
                            <small style="color:#64748b">Último commit:</small>
                            <div class="log-viewer" style="max-height:80px;margin-top:4px"><?= htmlspecialchars(explode("\n", $lastCommit)[0]) ?></div>
                        </div>
                        <?php endif; ?>
                        <button class="btn btn-secondary" onclick="if(confirm('Deseja reconectar? Isto vai resincronizar o repositório.')) document.getElementById('connect-form').style.display='block'">🔄 Reconectar</button>
                    <?php else: ?>
                        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
                            <span class="badge badge-red">● Desconectado</span>
                            <span style="color:#94a3b8;font-size:13px">Nenhum repositório vinculado</span>
                        </div>
                    <?php endif; ?>
                    
                    <form method="POST" action="api.php?action=connect_repo" id="connect-form" style="<?= $isConnected ? 'display:none;' : '' ?>margin-top:16px">
                        <div class="form-group">
                            <label>URL do Repositório (SSH ou HTTPS)</label>
                            <input type="text" name="repo_url" value="<?= htmlspecialchars($ghConfig['repo_url'] ?? '') ?>" placeholder="git@github.com:segredounlock/segredogsmserver.git">
                            <small>Ex: git@github.com:usuario/repo.git ou https://github.com/usuario/repo.git</small>
                        </div>
                        <div class="form-group">
                            <label>Personal Access Token (PAT) — para HTTPS</label>
                            <input type="password" name="github_token" placeholder="ghp_xxxxxxxxxxxxxxxxxxxx">
                            <small>Necessário apenas para repos HTTPS privados. <a href="https://github.com/settings/tokens/new" target="_blank" style="color:#3b82f6">Gerar token no GitHub →</a></small>
                        </div>
                        <div class="form-group">
                            <label>Branch</label>
                            <input type="text" name="branch" value="<?= htmlspecialchars($ghConfig['branch'] ?? 'main') ?>" placeholder="main">
                        </div>
                        <button type="submit" class="btn btn-success" id="btn-connect">🔗 Conectar e Sincronizar</button>
                    </form>
                </div>

                <!-- Webhook Config -->
                <div class="card" style="margin-bottom:16px">
                    <h3>🔔 Webhook (Sync Automático)</h3>
                    <form method="POST" action="api.php?action=save_github">
                        <input type="hidden" name="repo_url" value="<?= htmlspecialchars($ghConfig['repo_url'] ?? '') ?>">
                        <input type="hidden" name="branch" value="<?= htmlspecialchars($ghConfig['branch'] ?? 'main') ?>">
                        <div class="form-group">
                            <label>Webhook Secret</label>
                            <input type="text" name="webhook_secret" value="<?= htmlspecialchars($ghConfig['webhook_secret'] ?? '') ?>" placeholder="Crie um secret seguro para o webhook">
                            <small>Mesmo valor que você configura no GitHub → Settings → Webhooks → Secret</small>
                        </div>
                        <button type="submit" class="btn btn-primary">💾 Salvar Webhook</button>
                    </form>
                </div>

                <div class="card">
                    <h3>Como Configurar o Webhook no GitHub</h3>
                    <ol style="padding-left:20px;line-height:2;color:#94a3b8;font-size:14px">
                        <li>Vá no GitHub → Seu repositório → <strong>Settings → Webhooks</strong></li>
                        <li>Clique em <strong>Add webhook</strong></li>
                        <li>Payload URL: <code style="background:#0f172a;padding:2px 8px;border-radius:4px">https://api.segredounlock.com/php-backend/deploy/webhook.php</code></li>
                        <li>Content type: <code style="background:#0f172a;padding:2px 8px;border-radius:4px">application/json</code></li>
                        <li>Secret: <strong>Mesmo valor que configurou acima</strong></li>
                        <li>Selecione: <strong>Just the push event</strong></li>
                        <li>Clique em <strong>Add webhook</strong></li>
                    </ol>
                </div>
                
            <?php elseif ($page === 'deploy'): ?>
                <h1>🚀 Deploy</h1>
                
                <div id="deploy-result"></div>
                
                <div class="cards">
                    <div class="card">
                        <h3>Deploy Manual</h3>
                        <p style="color:#94a3b8;font-size:13px;margin-bottom:16px">
                            Puxa as últimas alterações do GitHub e atualiza o servidor.
                        </p>
                        <button class="btn btn-success" onclick="manualDeploy()" id="btn-deploy">
                            🚀 Fazer Deploy Agora
                        </button>
                    </div>
                    <div class="card">
                        <h3>Git Pull Forçado</h3>
                        <p style="color:#94a3b8;font-size:13px;margin-bottom:16px">
                            Descarta alterações locais e força sincronização com o GitHub.
                        </p>
                        <button class="btn btn-danger" onclick="forceDeploy()" id="btn-force">
                            ⚠️ Force Pull
                        </button>
                    </div>
                </div>

                <?php if ($lastCommit): ?>
                <div class="card">
                    <h3>Commits Atuais no Servidor</h3>
                    <div class="log-viewer"><?= htmlspecialchars($lastCommit) ?></div>
                </div>
                <?php endif; ?>

            <?php elseif ($page === 'logs'): ?>
                <h1>📋 Logs de Deploy</h1>
                
                <div style="margin-bottom:16px;display:flex;gap:10px">
                    <button class="btn btn-secondary" onclick="refreshLogs()">🔄 Atualizar</button>
                    <button class="btn btn-danger" onclick="clearLogs()">🗑️ Limpar Logs</button>
                </div>
                
                <div class="card">
                    <h3>Últimas 50 Entradas</h3>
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
            <?php endif; ?>
        </div>
    </div>

    <script>
    function manualDeploy() {
        if (!confirm('Deseja fazer deploy agora? Isto vai executar git pull.')) return;
        doDeploy('pull');
    }

    function forceDeploy() {
        if (!confirm('⚠️ ATENÇÃO: Isto vai descartar qualquer alteração local e forçar sincronização com o GitHub. Continuar?')) return;
        doDeploy('force');
    }

    function doDeploy(type) {
        var btn = document.getElementById(type === 'force' ? 'btn-force' : 'btn-deploy');
        var result = document.getElementById('deploy-result');
        btn.disabled = true;
        btn.textContent = '⏳ Executando...';
        result.innerHTML = '<div class="alert alert-info">⏳ Executando deploy...</div>';

        fetch('api.php?action=deploy&type=' + type)
            .then(function(r) { return r.json(); })
            .then(function(data) {
                btn.disabled = false;
                btn.textContent = type === 'force' ? '⚠️ Force Pull' : '🚀 Fazer Deploy Agora';
                if (data.success) {
                    result.innerHTML = '<div class="alert alert-success">✅ ' + data.message + '</div>';
                } else {
                    result.innerHTML = '<div class="alert alert-error">❌ ' + data.message + '</div>';
                }
            })
            .catch(function(err) {
                btn.disabled = false;
                btn.textContent = type === 'force' ? '⚠️ Force Pull' : '🚀 Fazer Deploy Agora';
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
        if (!confirm('Tem certeza que deseja limpar todos os logs?')) return;
        fetch('api.php?action=clear_logs')
            .then(function(r) { return r.json(); })
            .then(function(data) {
                document.getElementById('log-content').innerHTML = '<span class="success">Logs limpos.</span>';
            });
    }
    </script>
</body>
</html>
