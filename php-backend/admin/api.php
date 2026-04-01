<?php
/**
 * API endpoints do painel admin
 * Todas as ações requerem login ativo.
 */

require_once __DIR__ . '/auth.php';
requireLogin();

header('Content-Type: application/json');

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    // === Conectar repositório ===
    case 'connect_repo':
        $repoUrl = trim($_POST['repo_url'] ?? '');
        $token = trim($_POST['github_token'] ?? '');
        $branch = trim($_POST['branch'] ?? 'main');
        
        if (empty($repoUrl)) {
            header('Location: index.php?page=github&connect_error=' . urlencode('URL do repositório é obrigatória'));
            exit;
        }

        $repoPath = realpath(REPO_PATH);
        if (!$repoPath) $repoPath = REPO_PATH;
        
        // Se for HTTPS com token, injeta no URL
        $cloneUrl = $repoUrl;
        if (!empty($token) && strpos($repoUrl, 'https://') === 0) {
            $cloneUrl = str_replace('https://', 'https://' . $token . '@', $repoUrl);
        }
        
        $logFile = dirname(__DIR__) . '/deploy/deploy.log';
        $logLine = function($msg) use ($logFile) {
            $line = '[' . date('Y-m-d H:i:s') . '] ' . $msg . PHP_EOL;
            file_put_contents($logFile, $line, FILE_APPEND | LOCK_EX);
        };
        
        $logLine('CONNECT: Iniciando conexão com repositório: ' . $repoUrl);
        
        if (is_dir($repoPath . '/.git')) {
            // Já tem git — atualiza remote e faz pull
            $commands = [
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' remote set-url origin ' . escapeshellarg($cloneUrl),
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' fetch origin ' . escapeshellarg($branch),
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' reset --hard origin/' . escapeshellarg($branch),
            ];
        } else {
            // Clone novo — clona em temp e move .git
            $tempDir = '/tmp/repo-clone-' . time();
            $commands = [
                GIT_BIN . ' clone --branch ' . escapeshellarg($branch) . ' ' . escapeshellarg($cloneUrl) . ' ' . escapeshellarg($tempDir),
                'cp -r ' . escapeshellarg($tempDir . '/.git') . ' ' . escapeshellarg($repoPath . '/.git'),
                'rm -rf ' . escapeshellarg($tempDir),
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
            // Salva config
            $config = [
                'repo_url' => $repoUrl,
                'branch' => $branch,
                'webhook_secret' => $ghConfig['webhook_secret'] ?? '',
                'connected_at' => date('Y-m-d H:i:s'),
                'updated_at' => date('Y-m-d H:i:s'),
            ];
            // Load existing config to preserve webhook_secret
            $existingConfig = [];
            if (file_exists(GITHUB_CONFIG_FILE)) {
                $existingConfig = json_decode(file_get_contents(GITHUB_CONFIG_FILE), true) ?: [];
            }
            $config['webhook_secret'] = $existingConfig['webhook_secret'] ?? '';
            file_put_contents(GITHUB_CONFIG_FILE, json_encode($config, JSON_PRETTY_PRINT), LOCK_EX);
            
            $logLine('SUCCESS: Repositório conectado com sucesso');
            header('Location: index.php?page=github&connected=1');
        } else {
            $logLine('FAILED: Falha ao conectar repositório');
            header('Location: index.php?page=github&connect_error=' . urlencode('Falha: ' . implode(' | ', $output)));
        }
        exit;

    // === Salvar config GitHub ===
    case 'save_github':
        $config = [
            'repo_url' => trim($_POST['repo_url'] ?? ''),
            'branch' => trim($_POST['branch'] ?? 'main'),
            'webhook_secret' => trim($_POST['webhook_secret'] ?? ''),
            'updated_at' => date('Y-m-d H:i:s'),
        ];
        
        file_put_contents(GITHUB_CONFIG_FILE, json_encode($config, JSON_PRETTY_PRINT), LOCK_EX);
        
        // Atualiza webhook.php com o secret
        updateWebhookConfig($config);
        
        // Redirect back
        header('Location: index.php?page=github&saved=1');
        exit;

    // === Deploy manual ===
    case 'deploy':
        $type = $_GET['type'] ?? 'pull';
        $repoPath = realpath(REPO_PATH);
        
        if (!$repoPath || !is_dir($repoPath . '/.git')) {
            echo json_encode(['success' => false, 'message' => 'Repositório git não encontrado. Execute o setup primeiro.']);
            exit;
        }

        // Load config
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
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' reset --hard origin/' . escapeshellarg($branch),
            ];
            $logLine('DEPLOY: Force pull iniciado pelo admin');
        } else {
            $commands = [
                GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' pull origin ' . escapeshellarg($branch),
            ];
            $logLine('DEPLOY: Pull manual iniciado pelo admin');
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
            echo json_encode([
                'success' => true, 
                'message' => 'Deploy realizado com sucesso!',
                'output' => implode("\n", $output)
            ]);
        } else {
            $logLine('FAILED: Deploy manual falhou');
            echo json_encode([
                'success' => false, 
                'message' => 'Falha no deploy: ' . implode("\n", $output)
            ]);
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
    
    // Atualiza WEBHOOK_SECRET
    if (!empty($config['webhook_secret'])) {
        $content = preg_replace(
            "/define\('WEBHOOK_SECRET',[^)]+\);/",
            "define('WEBHOOK_SECRET', '" . addslashes($config['webhook_secret']) . "');",
            $content
        );
    }
    
    // Atualiza BRANCH
    if (!empty($config['branch'])) {
        $content = preg_replace(
            "/define\('BRANCH',[^)]+\);/",
            "define('BRANCH', '" . addslashes($config['branch']) . "');",
            $content
        );
    }
    
    file_put_contents($webhookFile, $content, LOCK_EX);
}
