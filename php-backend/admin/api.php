<?php
/**
 * API endpoints do painel admin
 * Todas as ações requerem login ativo (exceto github_callback).
 */

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/helpers.php';

// github_callback não exige login (é redirect do GitHub)
$action = $_GET['action'] ?? $_POST['action'] ?? '';
if ($action !== 'github_callback') {
    requireLogin();
}

header('Content-Type: application/json');

switch ($action) {

    // === GitHub OAuth: redireciona para autorização ===
    case 'github_auth':
        if (empty(GITHUB_CLIENT_ID)) {
            header('Location: index.php?page=github&connect_error=' . urlencode('GITHUB_CLIENT_ID não configurado. Edite config.php.'));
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
        // Não exigir login imediatamente — o redirect do GitHub perde a sessão Strict
        // Verificar se tem sessão ativa; se não, redirecionar para login com os params
        startAdminSession();
        if (!isLoggedIn()) {
            // Salvar code/state na sessão temporária e mandar logar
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

        // Verificar state para prevenir CSRF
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
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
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
        $ghConfig = [];
        if (file_exists(GITHUB_CONFIG_FILE)) {
            $ghConfig = json_decode(file_get_contents(GITHUB_CONFIG_FILE), true) ?: [];
        }
        $ghConfig['github_token'] = $tokenData['access_token'];
        $ghConfig['github_user'] = $userData['login'] ?? '';
        $ghConfig['github_avatar'] = $userData['avatar_url'] ?? '';
        $ghConfig['github_connected_at'] = date('Y-m-d H:i:s');
        file_put_contents(GITHUB_CONFIG_FILE, json_encode($ghConfig, JSON_PRETTY_PRINT), LOCK_EX);

        header('Location: index.php?page=github&oauth_ok=1');
        exit;

    // === Listar repositórios do usuário via GitHub API ===
    case 'github_repos':
        $ghConfig = [];
        if (file_exists(GITHUB_CONFIG_FILE)) {
            $ghConfig = json_decode(file_get_contents(GITHUB_CONFIG_FILE), true) ?: [];
        }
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
        $ghConfig = [];
        if (file_exists(GITHUB_CONFIG_FILE)) {
            $ghConfig = json_decode(file_get_contents(GITHUB_CONFIG_FILE), true) ?: [];
        }
        unset($ghConfig['github_token'], $ghConfig['github_user'], $ghConfig['github_avatar'], $ghConfig['github_connected_at']);
        file_put_contents(GITHUB_CONFIG_FILE, json_encode($ghConfig, JSON_PRETTY_PRINT), LOCK_EX);
        header('Location: index.php?page=github&disconnected=1');
        exit;

    // === Conectar repositório (usa token OAuth salvo) ===
    case 'connect_repo':
        $repoUrl = trim($_POST['repo_url'] ?? '');
        $branch = trim($_POST['branch'] ?? 'main');
        
        if (empty($repoUrl)) {
            header('Location: index.php?page=github&connect_error=' . urlencode('URL do repositório é obrigatória'));
            exit;
        }

        // Carregar token OAuth salvo
        $ghConfig = [];
        if (file_exists(GITHUB_CONFIG_FILE)) {
            $ghConfig = json_decode(file_get_contents(GITHUB_CONFIG_FILE), true) ?: [];
        }
        $token = $ghConfig['github_token'] ?? '';

        $repoPath = realpath(REPO_PATH);
        if (!$repoPath) $repoPath = REPO_PATH;
        
        // Injetar token no URL HTTPS
        $cloneUrl = $repoUrl;
        if (!empty($token) && strpos($repoUrl, 'https://') === 0) {
            $cloneUrl = str_replace('https://', 'https://' . $token . '@', $repoUrl);
        }
        
        $logFile = dirname(__DIR__) . '/deploy/deploy.log';
        $logLine = function($msg) use ($logFile) {
            $line = '[' . date('Y-m-d H:i:s') . '] ' . $msg . PHP_EOL;
            file_put_contents($logFile, $line, FILE_APPEND | LOCK_EX);
        };
        
        $logLine('CONNECT: repo_path=' . $repoPath);
        
        if (isGitRepo($repoPath)) {
            // Repo já existe — atualizar remote e sincronizar
            $logLine('CONNECT: Repo existente detectado, atualizando...');
            $commands = [
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' remote set-url origin ' . escapeshellarg($cloneUrl),
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' fetch origin ' . escapeshellarg($branch),
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout init --cone',
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout set php-backend',
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' reset --hard origin/' . escapeshellarg($branch),
            ];
        } else {
            // Bootstrap direto no diretório final (sem clone temporário)
            $logLine('CONNECT: Nenhum repo detectado, inicializando com git init...');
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
            $result = [];
            $exitCode = 0;
            exec($cmd . ' 2>&1', $result, $exitCode);
            $cmdOutput = implode("\n", $result);
            $output[] = $cmdOutput;
            $logLine("CMD: {$cmd} → exit={$exitCode}");
            if ($exitCode !== 0) {
                $success = false;
                $logLine("ERROR: " . $cmdOutput);
                break;
            }
        }
        
        if ($success) {
            $ghConfig['repo_url'] = $repoUrl;
            $ghConfig['branch'] = $branch;
            $ghConfig['connected_at'] = date('Y-m-d H:i:s');
            $ghConfig['updated_at'] = date('Y-m-d H:i:s');
            file_put_contents(GITHUB_CONFIG_FILE, json_encode($ghConfig, JSON_PRETTY_PRINT), LOCK_EX);
            
            $logLine('SUCCESS: Repositório conectado com sucesso');
            header('Location: index.php?page=github&connected=1');
        } else {
            $logLine('FAILED: Falha ao conectar repositório');
            header('Location: index.php?page=github&connect_error=' . urlencode('Falha: ' . implode(' | ', $output)));
        }
        exit;

    // === Salvar config webhook ===
    case 'save_github':
        $ghConfig = [];
        if (file_exists(GITHUB_CONFIG_FILE)) {
            $ghConfig = json_decode(file_get_contents(GITHUB_CONFIG_FILE), true) ?: [];
        }
        $ghConfig['webhook_secret'] = trim($_POST['webhook_secret'] ?? '');
        $ghConfig['updated_at'] = date('Y-m-d H:i:s');
        
        file_put_contents(GITHUB_CONFIG_FILE, json_encode($ghConfig, JSON_PRETTY_PRINT), LOCK_EX);
        updateWebhookConfig($ghConfig);
        
        header('Location: index.php?page=github&saved=1');
        exit;

    // === Deploy manual ===
    case 'deploy':
        $type = $_GET['type'] ?? 'pull';
        $repoPath = realpath(REPO_PATH);
        if (!$repoPath) $repoPath = REPO_PATH;
        
        if (!isGitRepo($repoPath)) {
            echo json_encode(['success' => false, 'message' => 'Repositório git não encontrado.']);
            exit;
        }

        $ghConfig = [];
        if (file_exists(GITHUB_CONFIG_FILE)) {
            $ghConfig = json_decode(file_get_contents(GITHUB_CONFIG_FILE), true) ?: [];
        }
        $branch = $ghConfig['branch'] ?? 'main';

        $logFile = dirname(__DIR__) . '/deploy/deploy.log';
        $logLine = function($msg) use ($logFile) {
            $line = '[' . date('Y-m-d H:i:s') . '] ' . $msg . PHP_EOL;
            file_put_contents($logFile, $line, FILE_APPEND | LOCK_EX);
        };

        if ($type === 'force') {
            $commands = [
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' fetch origin ' . escapeshellarg($branch),
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout init --cone',
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout set php-backend',
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' reset --hard origin/' . escapeshellarg($branch),
            ];
            $logLine('DEPLOY: Force pull (sparse) iniciado pelo admin');
        } else {
            $commands = [
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout init --cone',
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout set php-backend',
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' pull origin ' . escapeshellarg($branch),
            ];
            $logLine('DEPLOY: Pull manual (sparse) iniciado pelo admin');
        }

        $output = [];
        $success = true;
        foreach ($commands as $cmd) {
            $result = [];
            $exitCode = 0;
            exec($cmd . ' 2>&1', $result, $exitCode);
            $cmdOutput = implode("\n", $result);
            $output[] = $cmdOutput;
            $logLine("CMD: {$cmd} → exit={$exitCode}");
            if ($exitCode !== 0) {
                $success = false;
                $logLine("ERROR: " . $cmdOutput);
                break;
            }
        }

        if ($success) {
            $logLine('SUCCESS: Deploy manual concluído pelo admin');
            echo json_encode(['success' => true, 'message' => 'Deploy realizado com sucesso!', 'output' => implode("\n", $output)]);
        } else {
            $logLine('FAILED: Deploy manual falhou');
            echo json_encode(['success' => false, 'message' => 'Falha no deploy: ' . implode("\n", $output)]);
        }
        exit;

    // === Logs ===
    case 'logs':
        $logFile = dirname(__DIR__) . '/deploy/deploy.log';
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
        $logFile = dirname(__DIR__) . '/deploy/deploy.log';
        file_put_contents($logFile, '[' . date('Y-m-d H:i:s') . '] Logs limpos pelo admin.' . PHP_EOL, LOCK_EX);
        echo json_encode(['success' => true]);
        exit;

    // === Diagnóstico do repositório ===
    case 'git_diag':
        $repoPath = realpath(REPO_PATH);
        if (!$repoPath) $repoPath = REPO_PATH;
        
        $diag = [
            'repo_path' => $repoPath,
            'repo_path_exists' => is_dir($repoPath),
            'git_dir_exists' => is_dir($repoPath . '/.git'),
            'git_file_exists' => is_file($repoPath . '/.git'),
        ];
        
        // Tentar rev-parse
        $revResult = [];
        $revExit = 1;
        exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' rev-parse --is-inside-work-tree 2>&1', $revResult, $revExit);
        $diag['rev_parse_exit'] = $revExit;
        $diag['rev_parse_output'] = trim(implode(' ', $revResult));
        
        // Git dir
        $gdResult = [];
        exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' rev-parse --git-dir 2>&1', $gdResult);
        $diag['git_dir'] = trim(implode(' ', $gdResult));
        
        // Listar conteúdo raiz
        $diag['root_contents'] = scandir($repoPath) ?: [];
        
        // isGitRepo result
        $diag['isGitRepo'] = isGitRepo($repoPath);
        
        // Git version
        $diag['git_version'] = trim(shell_exec(GIT_BIN . ' --version 2>&1') ?: '');
        
        echo json_encode($diag, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        exit;

    default:
        echo json_encode(['error' => 'Ação inválida']);
        exit;
}

/**
 * Atualiza o deploy/webhook.php com a config salva
 */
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
