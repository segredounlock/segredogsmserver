<?php
/**
 * API endpoints do painel admin
 * Todas as ações requerem login ativo (exceto github_callback).
 * Suporta modo duplo: Git (quando disponível) ou ZIP (fallback).
 */

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/helpers.php';

// github_callback não exige login (é redirect do GitHub)
$action = $_GET['action'] ?? $_POST['action'] ?? '';
if ($action !== 'github_callback') {
    requireLogin();
}

header('Content-Type: application/json');

$logFile = dirname(__DIR__) . '/deploy/deploy.log';

switch ($action) {

    // === GitHub OAuth: redireciona para autorização ===
    case 'github_auth':
        if (empty(GITHUB_CLIENT_ID)) {
            header('Location: index.php?page=github&connect_error=' . urlencode('GITHUB_CLIENT_ID não configurado. Defina a variável de ambiente.'));
            exit;
        }
        $state = bin2hex(random_bytes(16));
        session_start();
        $_SESSION['github_oauth_state'] = $state;
        
        $params = http_build_query([
            'client_id' => GITHUB_CLIENT_ID,
            'redirect_uri' => 'https://api.segredounlock.com/php-backend/admin/api.php?action=github_callback',
            'scope' => 'repo',
            'state' => $state,
        ]);
        header('Location: https://github.com/login/oauth/authorize?' . $params);
        exit;

    // === GitHub OAuth: callback após autorização ===
    case 'github_callback':
        startAdminSession();
        if (!isLoggedIn()) {
            $_SESSION['github_pending_code'] = $_GET['code'] ?? '';
            $_SESSION['github_pending_state'] = $_GET['state'] ?? '';
            header('Location: login.php?redirect=github_callback');
            exit;
        }

        $code = $_GET['code'] ?? '';
        $state = $_GET['state'] ?? '';
        $error = $_GET['error'] ?? '';

        if ($error) {
            header('Location: index.php?page=github&connect_error=' . urlencode('GitHub negou acesso: ' . $error));
            exit;
        }

        if (empty($code)) {
            header('Location: index.php?page=github&connect_error=' . urlencode('Código de autorização não recebido'));
            exit;
        }

        if (empty($_SESSION['github_oauth_state']) || $state !== $_SESSION['github_oauth_state']) {
            header('Location: index.php?page=github&connect_error=' . urlencode('Estado inválido (CSRF). Tente novamente.'));
            exit;
        }
        unset($_SESSION['github_oauth_state']);

        // Trocar code por access token
        $ch = curl_init('https://github.com/login/oauth/access_token');
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode([
                'client_id' => GITHUB_CLIENT_ID,
                'client_secret' => GITHUB_CLIENT_SECRET,
                'code' => $code,
            ]),
            CURLOPT_HTTPHEADER => [
                'Content-Type: application/json',
                'Accept: application/json',
            ],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 15,
        ]);
        $response = curl_exec($ch);
        curl_close($ch);

        $tokenData = json_decode($response, true);
        if (empty($tokenData['access_token'])) {
            $errMsg = $tokenData['error_description'] ?? $tokenData['error'] ?? 'Erro desconhecido';
            header('Location: index.php?page=github&connect_error=' . urlencode('Falha ao obter token: ' . $errMsg));
            exit;
        }

        // Buscar dados do usuário
        $ch = curl_init('https://api.github.com/user');
        curl_setopt_array($ch, [
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $tokenData['access_token'],
                'Accept: application/json',
                'User-Agent: SegredoUnlockAdmin/1.0',
            ],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 10,
        ]);
        $userResponse = curl_exec($ch);
        curl_close($ch);
        $userData = json_decode($userResponse, true);

        // Salvar no config
        $ghConfig = loadGhConfig();
        $ghConfig['github_token'] = $tokenData['access_token'];
        $ghConfig['github_user'] = $userData['login'] ?? '';
        $ghConfig['github_avatar'] = $userData['avatar_url'] ?? '';
        $ghConfig['github_connected_at'] = date('Y-m-d H:i:s');
        saveGhConfig($ghConfig);

        header('Location: index.php?page=github&oauth_ok=1');
        exit;

    // === Listar repositórios ===
    case 'github_repos':
        $ghConfig = loadGhConfig();
        $token = $ghConfig['github_token'] ?? '';
        if (empty($token)) {
            echo json_encode(['error' => 'GitHub não conectado']);
            exit;
        }

        $page_num = intval($_GET['page_num'] ?? 1);
        $ch = curl_init('https://api.github.com/user/repos?per_page=50&sort=updated&page=' . $page_num);
        curl_setopt_array($ch, [
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $token,
                'Accept: application/json',
                'User-Agent: SegredoUnlockAdmin/1.0',
            ],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 15,
        ]);
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode === 401) {
            echo json_encode(['error' => 'Token expirado. Reconecte o GitHub.']);
            exit;
        }

        $repos = json_decode($response, true) ?: [];
        $result = [];
        foreach ($repos as $repo) {
            $result[] = [
                'full_name' => $repo['full_name'],
                'clone_url' => $repo['clone_url'],
                'ssh_url' => $repo['ssh_url'],
                'private' => $repo['private'],
                'default_branch' => $repo['default_branch'],
                'updated_at' => $repo['updated_at'],
            ];
        }
        echo json_encode(['repos' => $result]);
        exit;

    // === Desconectar GitHub OAuth ===
    case 'github_disconnect':
        $ghConfig = loadGhConfig();
        unset($ghConfig['github_token'], $ghConfig['github_user'], $ghConfig['github_avatar'], $ghConfig['github_connected_at']);
        saveGhConfig($ghConfig);
        header('Location: index.php?page=github&disconnected=1');
        exit;

    // === Conectar repositório (modo duplo: git ou zip) ===
    case 'connect_repo':
        $repoUrl = trim($_POST['repo_url'] ?? '');
        $branch = trim($_POST['branch'] ?? 'main');
        
        if (empty($repoUrl)) {
            header('Location: index.php?page=github&connect_error=' . urlencode('URL do repositório é obrigatória'));
            exit;
        }

        $ghConfig = loadGhConfig();
        $token = $ghConfig['github_token'] ?? '';
        $repoPath = realpath(REPO_PATH) ?: REPO_PATH;
        $deployMode = getDeployMode();
        
        safeLog($logFile, "CONNECT: repo_path={$repoPath} mode={$deployMode}");

        if ($deployMode === 'git') {
            // --- Modo Git ---
            $cloneUrl = $repoUrl;
            if (!empty($token) && strpos($repoUrl, 'https://') === 0) {
                $cloneUrl = str_replace('https://', 'https://' . $token . '@', $repoUrl);
            }

            if (isGitRepo($repoPath)) {
                safeLog($logFile, 'CONNECT: Repo existente detectado, atualizando...');
                $commands = [
                    GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' remote set-url origin ' . escapeshellarg($cloneUrl),
                    GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' fetch origin ' . escapeshellarg($branch),
                    GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout init --cone',
                    GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout set php-backend',
                    GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' reset --hard origin/' . escapeshellarg($branch),
                ];
            } else {
                safeLog($logFile, 'CONNECT: Inicializando com git init...');
                $commands = [
                    GIT_BIN . ' init ' . escapeshellarg($repoPath),
                    GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' remote add origin ' . escapeshellarg($cloneUrl) . ' 2>&1 || ' . GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' remote set-url origin ' . escapeshellarg($cloneUrl),
                    GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' fetch --filter=blob:none origin ' . escapeshellarg($branch),
                    GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout init --cone',
                    GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout set php-backend',
                    GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' reset --hard origin/' . escapeshellarg($branch),
                ];
            }
            
            $success = true;
            $output = [];
            foreach ($commands as $cmd) {
                $r = runCommand($cmd);
                $output[] = $r['output'];
                safeLog($logFile, "CMD: " . maskTokenInUrl($cmd) . " → exit={$r['exit_code']}");
                if (!$r['success']) {
                    $success = false;
                    safeLog($logFile, "ERROR: " . $r['output']);
                    break;
                }
            }
            
            // Validação pós-execução: o repo realmente ficou válido?
            if ($success && !isGitRepo($repoPath)) {
                $success = false;
                safeLog($logFile, 'ERROR: Comandos rodaram mas o repositório NÃO ficou válido (rev-parse falhou). exec() pode estar bloqueado.');
                $output[] = 'Pós-validação falhou: repositório não detectado após comandos. Tentando fallback ZIP...';
                
                // Fallback automático para ZIP
                $repoFullName = extractRepoFullName($repoUrl);
                if (!empty($token) && !empty($repoFullName)) {
                    $zipResult = deployViaZip($repoFullName, $branch, $token, $repoPath, $logFile);
                    if ($zipResult['success']) {
                        $ghConfig['deploy_mode'] = 'zip';
                        $success = true;
                    } else {
                        $output[] = 'Fallback ZIP também falhou: ' . $zipResult['message'];
                    }
                }
            } else if ($success) {
                $ghConfig['deploy_mode'] = 'git';
            }
        } elseif ($deployMode === 'zip') {
            // --- Modo ZIP direto ---
            safeLog($logFile, 'CONNECT: Git indisponível, usando modo ZIP...');
            $repoFullName = extractRepoFullName($repoUrl);
            if (empty($repoFullName)) {
                header('Location: index.php?page=github&connect_error=' . urlencode('URL do repositório inválida'));
                exit;
            }
            if (empty($token)) {
                header('Location: index.php?page=github&connect_error=' . urlencode('Token GitHub necessário. Conecte o GitHub primeiro.'));
                exit;
            }
            $zipResult = deployViaZip($repoFullName, $branch, $token, $repoPath, $logFile);
            $success = $zipResult['success'];
            $output = [$zipResult['message']];
            $ghConfig['deploy_mode'] = 'zip';
        } else {
            header('Location: index.php?page=github&connect_error=' . urlencode('Servidor não suporta Git nem curl. Deploy impossível.'));
            exit;
        }
        
        if ($success) {
            $ghConfig['repo_url'] = $repoUrl;
            $ghConfig['branch'] = $branch;
            $ghConfig['connected_at'] = date('Y-m-d H:i:s');
            $ghConfig['updated_at'] = date('Y-m-d H:i:s');
            saveGhConfig($ghConfig);
            
            safeLog($logFile, 'SUCCESS: Repositório conectado com sucesso (modo: ' . ($ghConfig['deploy_mode'] ?? 'unknown') . ')');
            header('Location: index.php?page=github&connected=1');
        } else {
            safeLog($logFile, 'FAILED: Falha ao conectar repositório');
            header('Location: index.php?page=github&connect_error=' . urlencode('Falha: ' . implode(' | ', $output)));
        }
        exit;

    // === Salvar config webhook ===
    case 'save_github':
        $ghConfig = loadGhConfig();
        $ghConfig['webhook_secret'] = trim($_POST['webhook_secret'] ?? '');
        $ghConfig['updated_at'] = date('Y-m-d H:i:s');
        saveGhConfig($ghConfig);
        updateWebhookConfig($ghConfig);
        
        header('Location: index.php?page=github&saved=1');
        exit;

    // === Deploy manual (modo duplo) ===
    case 'deploy':
        $type = $_GET['type'] ?? 'pull';
        $repoPath = realpath(REPO_PATH) ?: REPO_PATH;
        $ghConfig = loadGhConfig();
        $branch = $ghConfig['branch'] ?? 'main';
        $savedMode = $ghConfig['deploy_mode'] ?? getDeployMode();
        
        safeLog($logFile, "DEPLOY: Iniciando ({$type}) modo={$savedMode}");

        if ($savedMode === 'zip' || (!isGitAvailable())) {
            // --- Deploy via ZIP ---
            $token = $ghConfig['github_token'] ?? '';
            $repoUrl = $ghConfig['repo_url'] ?? '';
            $repoFullName = extractRepoFullName($repoUrl);
            
            if (empty($token) || empty($repoFullName)) {
                echo json_encode(['success' => false, 'message' => 'Token ou repositório não configurado. Reconecte na aba GitHub.']);
                exit;
            }
            
            $zipResult = deployViaZip($repoFullName, $branch, $token, $repoPath, $logFile);
            echo json_encode([
                'success' => $zipResult['success'],
                'message' => $zipResult['message'],
                'mode' => 'zip',
            ]);
            exit;
        }
        
        // --- Deploy via Git ---
        if (!isGitRepo($repoPath)) {
            echo json_encode(['success' => false, 'message' => 'Repositório git não encontrado. Reconecte na aba GitHub.']);
            exit;
        }

        if ($type === 'force') {
            $commands = [
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' fetch origin ' . escapeshellarg($branch),
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout init --cone',
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout set php-backend',
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' reset --hard origin/' . escapeshellarg($branch),
            ];
            safeLog($logFile, 'DEPLOY: Force pull (sparse) iniciado pelo admin');
        } else {
            $commands = [
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout init --cone',
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout set php-backend',
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' pull origin ' . escapeshellarg($branch),
            ];
            safeLog($logFile, 'DEPLOY: Pull manual (sparse) iniciado pelo admin');
        }

        $output = [];
        $success = true;
        foreach ($commands as $cmd) {
            $r = runCommand($cmd);
            $output[] = $r['output'];
            safeLog($logFile, "CMD: " . maskTokenInUrl($cmd) . " → exit={$r['exit_code']}");
            if (!$r['success']) {
                $success = false;
                safeLog($logFile, "ERROR: " . $r['output']);
                break;
            }
        }

        if ($success) {
            safeLog($logFile, 'SUCCESS: Deploy manual concluído pelo admin');
            echo json_encode(['success' => true, 'message' => 'Deploy realizado com sucesso!', 'mode' => 'git', 'output' => implode("\n", $output)]);
        } else {
            safeLog($logFile, 'FAILED: Deploy manual falhou');
            echo json_encode(['success' => false, 'message' => 'Falha no deploy: ' . implode("\n", $output)]);
        }
        exit;

    // === Logs ===
    case 'logs':
        $html = '';
        if (file_exists($logFile)) {
            $lines = file($logFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            $lines = array_slice($lines, -50);
            foreach ($lines as $line) {
                $class = '';
                if (strpos($line, 'SUCCESS') !== false) $class = 'success';
                elseif (strpos($line, 'ERROR') !== false || strpos($line, 'FAILED') !== false) $class = 'error';
                elseif (strpos($line, 'SKIP') !== false) $class = 'warning';
                $html .= '<span class="' . $class . '">' . htmlspecialchars($line) . '</span>' . "\n";
            }
        }
        echo json_encode(['html' => $html]);
        exit;

    // === Limpar logs ===
    case 'clear_logs':
        file_put_contents($logFile, '[' . date('Y-m-d H:i:s') . '] Logs limpos pelo admin.' . PHP_EOL, LOCK_EX);
        echo json_encode(['success' => true]);
        exit;

    // === Diagnóstico completo do ambiente ===
    case 'git_diag':
        $diag = getGitEnvironmentDiagnostics();
        
        // Info adicional
        $repoPath = realpath(REPO_PATH) ?: REPO_PATH;
        $diag['root_contents'] = is_dir($repoPath) ? scandir($repoPath) : [];
        
        // Config salvo
        $ghConfig = loadGhConfig();
        $diag['saved_deploy_mode'] = $ghConfig['deploy_mode'] ?? 'not set';
        $diag['repo_configured'] = !empty($ghConfig['repo_url']);
        
        echo json_encode($diag, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        exit;

    default:
        echo json_encode(['error' => 'Ação inválida']);
        exit;
}

// ============================================================
// Funções auxiliares
// ============================================================

function loadGhConfig(): array {
    if (file_exists(GITHUB_CONFIG_FILE)) {
        return json_decode(file_get_contents(GITHUB_CONFIG_FILE), true) ?: [];
    }
    return [];
}

function saveGhConfig(array $config): void {
    file_put_contents(GITHUB_CONFIG_FILE, json_encode($config, JSON_PRETTY_PRINT), LOCK_EX);
}

function updateWebhookConfig($config) {
    $webhookFile = dirname(__DIR__) . '/deploy/webhook.php';
    if (!file_exists($webhookFile)) return;
    
    $content = file_get_contents($webhookFile);
    
    if (!empty($config['webhook_secret'])) {
        $content = preg_replace(
            "/define\('WEBHOOK_SECRET',[^)]+\);/",
            "define('WEBHOOK_SECRET', '" . addslashes($config['webhook_secret']) . "');",
            $content
        );
    }
    
    if (!empty($config['branch'])) {
        $content = preg_replace(
            "/define\('BRANCH',[^)]+\);/",
            "define('BRANCH', '" . addslashes($config['branch']) . "');",
            $content
        );
    }
    
    file_put_contents($webhookFile, $content, LOCK_EX);
}
