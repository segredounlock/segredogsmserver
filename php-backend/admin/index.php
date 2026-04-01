<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/helpers.php';
requireLogin();

// Load GitHub config
$ghConfig = [];
if (file_exists(GITHUB_CONFIG_FILE)) {
    $ghConfig = json_decode(file_get_contents(GITHUB_CONFIG_FILE), true) ?: [];
}

// GitHub OAuth status
$githubConnected = !empty($ghConfig['github_token']);
$githubUser = $ghConfig['github_user'] ?? '';
$githubAvatar = $ghConfig['github_avatar'] ?? '';

// Load deploy log (últimas 50 linhas)
$deployLog = '';
if (file_exists(DEPLOY_LOG)) {
    $lines = file(DEPLOY_LOG, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $lines = array_slice($lines, -50);
    $deployLog = implode("\n", $lines);
}

// Environment & Git status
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
        .form-group input:focus, .form-group select:focus { border-color: #3b82f6; }
        .form-group small { color: #64748b; font-size: 12px; margin-top: 4px; display: block; }
        
        /* Buttons */
        .btn { padding: 10px 20px; border-radius: 8px; border: none; font-size: 14px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; text-decoration: none; }
        .btn-primary { background: #3b82f6; color: white; }
        .btn-primary:hover { background: #2563eb; }
        .btn-success { background: #22c55e; color: white; }
        .btn-success:hover { background: #16a34a; }
        .btn-danger { background: #ef4444; color: white; }
        .btn-danger:hover { background: #dc2626; }
        .btn-secondary { background: #334155; color: #e2e8f0; }
        .btn-secondary:hover { background: #475569; }
        .btn-github { background: #24292f; color: white; border: 1px solid #444c56; }
        .btn-github:hover { background: #32383f; }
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

        /* GitHub user card */
        .gh-user { display: flex; align-items: center; gap: 12px; padding: 12px; background: #0f172a; border-radius: 8px; margin-bottom: 16px; }
        .gh-user img { width: 40px; height: 40px; border-radius: 50%; border: 2px solid #334155; }
        .gh-user .info { flex: 1; }
        .gh-user .info strong { display: block; font-size: 14px; }
        .gh-user .info small { color: #64748b; }

        /* Repo list */
        .repo-list { max-height: 300px; overflow-y: auto; border: 1px solid #334155; border-radius: 8px; }
        .repo-item { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-bottom: 1px solid #1e293b; cursor: pointer; transition: background 0.2s; }
        .repo-item:hover { background: #334155; }
        .repo-item:last-child { border-bottom: none; }
        .repo-item .repo-name { font-size: 14px; font-weight: 600; }
        .repo-item .repo-meta { font-size: 11px; color: #64748b; }
        .repo-item .repo-private { font-size: 10px; padding: 2px 6px; border-radius: 10px; background: #422006; color: #eab308; border: 1px solid #854d0e; }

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
                        <h3>GitHub OAuth</h3>
                        <div class="value <?= $githubConnected ? 'green' : 'red' ?>">
                            <?= $githubConnected ? '● Conectado' : '● Desconectado' ?>
                        </div>
                        <?php if ($githubUser): ?>
                            <small style="color:#64748b;margin-top:8px;display:block">@<?= htmlspecialchars($githubUser) ?></small>
                        <?php endif; ?>
                    </div>
                    <div class="card">
                        <h3>Repositório</h3>
                        <div class="value <?= $isRepoReady ? 'green' : 'red' ?>">
                            <?= $isRepoReady ? '● Sincronizado' : '● Não vinculado' ?>
                        </div>
                        <?php if ($currentBranch): ?>
                            <small style="color:#64748b;margin-top:8px;display:block">Branch: <?= htmlspecialchars($currentBranch) ?></small>
                        <?php endif; ?>
                        <small style="color:#64748b;margin-top:4px;display:block">Modo: <?= htmlspecialchars($deployMode) ?></small>
                    </div>
                    <div class="card">
                        <h3>Ambiente</h3>
                        <div class="value <?= $envDiag['git_available'] ? 'green' : ($envDiag['curl_available'] ? 'yellow' : 'red') ?>">
                            <?php if ($envDiag['git_available']): ?>
                                ● Git OK
                            <?php elseif ($envDiag['curl_available']): ?>
                                ● ZIP (sem Git)
                            <?php else: ?>
                                ● Indisponível
                            <?php endif; ?>
                        </div>
                        <small style="color:#64748b;margin-top:8px;display:block">
                            exec: <?= $envDiag['exec_available'] ? '✅' : '❌' ?>
                            | curl: <?= $envDiag['curl_available'] ? '✅' : '❌' ?>
                            | zip: <?= $envDiag['zip_available'] ? '✅' : '❌' ?>
                        </small>
                    </div>
                    <div class="card">
                        <h3>Webhook</h3>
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
                <h1>🔗 GitHub</h1>
                
                <?php if (isset($_GET['oauth_ok'])): ?>
                    <div class="alert alert-success">✅ GitHub conectado com sucesso como @<?= htmlspecialchars($githubUser) ?>!</div>
                <?php endif; ?>
                <?php if (isset($_GET['disconnected'])): ?>
                    <div class="alert alert-info">GitHub desconectado.</div>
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

                <!-- 1. Conexão OAuth GitHub -->
                <div class="card" style="margin-bottom:16px">
                    <h3>1️⃣ Conta GitHub</h3>
                    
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
                        <div style="display:flex;gap:10px">
                            <a href="api.php?action=github_auth" class="btn btn-github">🔄 Reconectar</a>
                            <a href="api.php?action=github_disconnect" class="btn btn-danger" onclick="return confirm('Desconectar GitHub?')">✂️ Desconectar</a>
                        </div>
                    <?php else: ?>
                        <p style="color:#94a3b8;font-size:14px;margin-bottom:16px">
                            Conecte sua conta GitHub para listar repositórios e sincronizar automaticamente.
                        </p>
                        <?php if (empty(GITHUB_CLIENT_ID)): ?>
                            <div class="alert alert-error" style="margin-bottom:12px">
                                ⚠️ <strong>GITHUB_CLIENT_ID</strong> não configurado. 
                                Edite <code>config.php</code> ou defina a variável de ambiente.
                                <br><br>
                                <strong>Como configurar:</strong><br>
                                1. Vá em <a href="https://github.com/settings/developers" target="_blank" style="color:#93c5fd">github.com → Settings → Developer settings → OAuth Apps</a><br>
                                2. Clique em <strong>New OAuth App</strong><br>
                                3. Callback URL: <code>https://api.segredounlock.com/php-backend/admin/api.php?action=github_callback</code><br>
                                4. Copie o Client ID e Client Secret para <code>config.php</code>
                            </div>
                        <?php else: ?>
                            <a href="api.php?action=github_auth" class="btn btn-github" style="font-size:16px;padding:14px 28px">
                                <svg width="20" height="20" viewBox="0 0 16 16" fill="white"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
                                Conectar com GitHub
                            </a>
                        <?php endif; ?>
                    <?php endif; ?>
                </div>

                <!-- 2. Selecionar Repositório -->
                <div class="card" style="margin-bottom:16px">
                    <h3>2️⃣ Selecionar Repositório</h3>
                    
                    <?php if (!$githubConnected): ?>
                        <p style="color:#64748b;font-size:13px">Conecte o GitHub primeiro (passo 1).</p>
                    <?php else: ?>
                        <?php
                        // $isRepoReady already computed at top
                        ?>
                        <?php if ($isRepoReady): ?>
                            <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
                                <span class="badge badge-green">● Sincronizado (<?= htmlspecialchars($deployMode) ?>)</span>
                                <span style="color:#94a3b8;font-size:13px">
                                    <?= htmlspecialchars($ghConfig['repo_url'] ?? '') ?> — branch: <strong><?= htmlspecialchars($currentBranch ?: ($ghConfig['branch'] ?? 'main')) ?></strong>
                                </span>
                            </div>
                            <?php if ($lastCommit): ?>
                            <div style="margin-bottom:12px">
                                <small style="color:#64748b">Último commit:</small>
                                <div class="log-viewer" style="max-height:60px;margin-top:4px"><?= htmlspecialchars(explode("\n", $lastCommit)[0]) ?></div>
                            </div>
                            <?php endif; ?>
                        <?php endif; ?>

                        <div style="margin-bottom:12px">
                            <button class="btn btn-secondary" onclick="loadRepos()" id="btn-load-repos">📂 Listar Meus Repositórios</button>
                        </div>
                        
                        <div id="repos-container" style="display:none">
                            <div id="repos-loading" style="color:#64748b;font-size:13px;padding:12px">⏳ Carregando...</div>
                            <div id="repos-list" class="repo-list" style="display:none"></div>
                        </div>

                        <!-- Form de conexão (preenchido ao selecionar repo ou manual) -->
                        <form method="POST" action="api.php?action=connect_repo" id="connect-form" style="margin-top:16px;display:<?= $isRepoConnected ? 'none' : 'block' ?>">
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

                        <?php if ($isRepoConnected): ?>
                            <button class="btn btn-secondary" style="margin-top:10px" onclick="document.getElementById('connect-form').style.display='block'">🔄 Trocar Repositório</button>
                        <?php endif; ?>
                    <?php endif; ?>
                </div>

                <!-- 3. Webhook -->
                <div class="card" style="margin-bottom:16px">
                    <h3>3️⃣ Webhook (Deploy Automático)</h3>
                    <form method="POST" action="api.php?action=save_github">
                        <div class="form-group">
                            <label>Webhook Secret</label>
                            <input type="text" name="webhook_secret" value="<?= htmlspecialchars($ghConfig['webhook_secret'] ?? '') ?>" placeholder="Crie um secret seguro">
                            <small>Mesmo valor que você configura no GitHub → Settings → Webhooks → Secret</small>
                        </div>
                        <button type="submit" class="btn btn-primary">💾 Salvar</button>
                    </form>
                </div>

                <div class="card">
                    <h3>📖 Como Configurar o Webhook</h3>
                    <ol style="padding-left:20px;line-height:2;color:#94a3b8;font-size:14px">
                        <li>Vá no GitHub → Seu repositório → <strong>Settings → Webhooks</strong></li>
                        <li>Clique em <strong>Add webhook</strong></li>
                        <li>Payload URL: <code style="background:#0f172a;padding:2px 8px;border-radius:4px">https://api.segredounlock.com/php-backend/deploy/webhook.php</code></li>
                        <li>Content type: <code style="background:#0f172a;padding:2px 8px;border-radius:4px">application/json</code></li>
                        <li>Secret: <strong>Mesmo valor salvo acima</strong></li>
                        <li>Events: <strong>Just the push event</strong></li>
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
    // === Deploy ===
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

    // === Logs ===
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
            .then(function(data) {
                document.getElementById('log-content').innerHTML = '<span class="success">Logs limpos.</span>';
            });
    }

    // === GitHub Repos ===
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
                    list.innerHTML = '<div style="padding:12px;color:#ef4444">' + data.error + '</div>';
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

                if (!html) {
                    html = '<div style="padding:12px;color:#64748b">Nenhum repositório encontrado.</div>';
                }

                list.innerHTML = html;
                list.style.display = 'block';
            })
            .catch(function() {
                btn.disabled = false;
                btn.textContent = '📂 Listar Meus Repositórios';
                loading.style.display = 'none';
                list.innerHTML = '<div style="padding:12px;color:#ef4444">Erro ao carregar repositórios.</div>';
                list.style.display = 'block';
            });
    }

    function selectRepo(cloneUrl, branch) {
        document.getElementById('repo_url').value = cloneUrl;
        document.getElementById('repo_branch').value = branch;
        document.getElementById('connect-form').style.display = 'block';
        document.getElementById('repos-container').style.display = 'none';
        // Scroll to form
        document.getElementById('connect-form').scrollIntoView({ behavior: 'smooth' });
    }
    </script>
</body>
</html>
