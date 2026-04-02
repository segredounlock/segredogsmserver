<?php
/**
 * GitHub Webhook — Auto Deploy (modo duplo: Git ou ZIP)
 * 
 * Recebe push events do GitHub e atualiza automaticamente.
 * Se Git não estiver disponível, usa download via ZIP.
 */

// ============================================================
// CONFIGURAÇÃO
// ============================================================
$webhookSecret = getenv('GITHUB_WEBHOOK_SECRET')
    ?: getenv('REDIRECT_GITHUB_WEBHOOK_SECRET')
    ?: ($_SERVER['GITHUB_WEBHOOK_SECRET'] ?? '')
    ?: ($_SERVER['REDIRECT_GITHUB_WEBHOOK_SECRET'] ?? '');
if (!$webhookSecret) {
    error_log('[SEGREDO] GITHUB_WEBHOOK_SECRET deve ser definido como variável de ambiente.');
}
define('WEBHOOK_SECRET', $webhookSecret);
if (!defined('REPO_PATH')) define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__, 2));
define('BRANCH', getenv('DEPLOY_BRANCH') ?: 'main');
define('LOG_FILE', __DIR__ . '/deploy.log');
define('GIT_BIN', '/usr/bin/git');

// Carregar helpers compartilhados
$helpersFile = dirname(__DIR__) . '/admin/helpers.php';
if (file_exists($helpersFile)) {
    require_once dirname(__DIR__) . '/admin/config.php';
    require_once $helpersFile;
    $hasHelpers = true;
} else {
    $hasHelpers = false;
}

// ============================================================
// FUNÇÕES LOCAIS
// ============================================================

function logMsg(string $msg): void {
    if (function_exists('safeLog')) {
        safeLog(LOG_FILE, $msg);
    } else {
        $line = '[' . date('Y-m-d H:i:s') . '] ' . $msg . PHP_EOL;
        file_put_contents(LOG_FILE, $line, FILE_APPEND | LOCK_EX);
    }
}

function jsonResponse(array $data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function verifySignature(string $payload, string $signature): bool {
    if (empty($signature)) return false;
    $expected = 'sha256=' . hash_hmac('sha256', $payload, WEBHOOK_SECRET);
    return hash_equals($expected, $signature);
}

// ============================================================
// PROCESSAMENTO
// ============================================================

// Apenas POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['status' => 'ok', 'message' => 'Deploy endpoint ativo. Use POST via GitHub webhook.']);
}

// Ler payload
$payload = file_get_contents('php://input');
if (empty($payload)) {
    logMsg('ERROR: Payload vazio');
    jsonResponse(['error' => 'Payload vazio'], 400);
}

// Verificar assinatura do GitHub
$signature = $_SERVER['HTTP_X_HUB_SIGNATURE_256'] ?? '';
if (!empty(WEBHOOK_SECRET) && !verifySignature($payload, $signature)) {
    logMsg('ERROR: Assinatura inválida');
    jsonResponse(['error' => 'Assinatura inválida'], 403);
}
if (empty(WEBHOOK_SECRET)) {
    logMsg('WARNING: GITHUB_WEBHOOK_SECRET não configurado — assinatura não verificada');
}

// Decodificar
$data = json_decode($payload, true);
if (!$data) {
    logMsg('ERROR: JSON inválido');
    jsonResponse(['error' => 'JSON inválido'], 400);
}

// Verificar branch
$ref = $data['ref'] ?? '';
$expectedRef = 'refs/heads/' . BRANCH;
if ($ref !== $expectedRef) {
    logMsg("SKIP: Push em branch diferente: {$ref} (esperado: {$expectedRef})");
    jsonResponse(['status' => 'skipped', 'message' => "Branch ignorada: {$ref}"]);
}

// Informações do commit
$pusher = $data['pusher']['name'] ?? 'unknown';
$commitMsg = $data['head_commit']['message'] ?? 'N/A';
$commitId = substr($data['head_commit']['id'] ?? '', 0, 7);

// Determinar modo de deploy
$repoPath = realpath(REPO_PATH) ?: REPO_PATH;
$deployMode = 'none';
$ghConfig = [];

if ($hasHelpers) {
    $deployMode = getDeployMode();
    
    // Carregar config salva para verificar modo preferido
    $configFile = dirname(__DIR__) . '/admin/github_config.json';
    if (file_exists($configFile)) {
        $ghConfig = json_decode(file_get_contents($configFile), true) ?: [];
    }
    $savedMode = $ghConfig['deploy_mode'] ?? $deployMode;
} else {
    // Sem helpers, tentar Git diretamente (modo legado)
    $savedMode = 'git';
}

logMsg("DEPLOY: Webhook recebido. Commit: {$commitId} por {$pusher} — modo: {$savedMode}");

if ($savedMode === 'zip' || ($hasHelpers && !isGitAvailable())) {
    // === Deploy via ZIP ===
    if (!$hasHelpers) {
        logMsg('ERROR: helpers.php não encontrado para deploy ZIP');
        jsonResponse(['error' => 'Configuração incompleta'], 500);
    }
    
    $token = $ghConfig['github_token'] ?? '';
    $repoUrl = $ghConfig['repo_url'] ?? '';
    $repoFullName = extractRepoFullName($repoUrl);
    
    if (empty($token) || empty($repoFullName)) {
        logMsg('ERROR: Token ou repositório não configurado para deploy ZIP');
        jsonResponse(['error' => 'Token ou repositório não configurado'], 500);
    }
    
    $zipResult = deployViaZip($repoFullName, BRANCH, $token, $repoPath, LOG_FILE);
    
    if ($zipResult['success']) {
        logMsg("SUCCESS: Deploy ZIP concluído. Commit: {$commitId} por {$pusher} — {$commitMsg}");
        jsonResponse([
            'status' => 'success',
            'mode' => 'zip',
            'message' => 'Deploy via ZIP realizado com sucesso',
            'commit' => $commitId,
            'pusher' => $pusher,
        ]);
    } else {
        logMsg("FAILED: Deploy ZIP falhou: " . $zipResult['message']);
        jsonResponse(['status' => 'error', 'message' => $zipResult['message']], 500);
    }
} else {
    // === Deploy via Git ===
    if ($hasHelpers && !isGitRepo($repoPath)) {
        logMsg("ERROR: Repositório Git não detectado em: {$repoPath}");
        jsonResponse(['error' => 'Repositório git não encontrado no servidor', 'path' => $repoPath], 500);
    }
    
    $commands = [
        GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' fetch origin ' . escapeshellarg(BRANCH),
        GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout init --cone',
        GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' sparse-checkout set php-backend',
        GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' reset --hard origin/' . escapeshellarg(BRANCH),
    ];

    $output = [];
    $success = true;
    foreach ($commands as $cmd) {
        if ($hasHelpers) {
            $r = runCommand($cmd);
            $output[] = ['cmd' => maskTokenInUrl($cmd), 'output' => $r['output'], 'exit' => $r['exit_code']];
            logMsg("CMD: " . maskTokenInUrl($cmd) . " → exit={$r['exit_code']}");
            if (!$r['success']) {
                $success = false;
                logMsg("ERROR: " . $r['output']);
                break;
            }
        } else {
            $result = [];
            $exitCode = 0;
            exec($cmd . ' 2>&1', $result, $exitCode);
            $output[] = ['cmd' => $cmd, 'output' => implode("\n", $result), 'exit' => $exitCode];
            logMsg("CMD: {$cmd} → exit={$exitCode}");
            if ($exitCode !== 0) {
                $success = false;
                logMsg("ERROR: Falha no comando: " . implode("\n", $result));
                break;
            }
        }
    }

    if ($success) {
        logMsg("SUCCESS: Deploy concluído. Commit: {$commitId} por {$pusher} — {$commitMsg}");
        jsonResponse([
            'status' => 'success',
            'mode' => 'git',
            'message' => 'Deploy realizado com sucesso',
            'commit' => $commitId,
            'pusher' => $pusher,
            'commit_message' => $commitMsg,
        ]);
    } else {
        logMsg("FAILED: Deploy falhou.");
        jsonResponse([
            'status' => 'error',
            'message' => 'Falha no deploy',
            'details' => $output,
        ], 500);
    }
}
