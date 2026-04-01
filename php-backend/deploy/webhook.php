<?php
/**
 * GitHub Webhook — Auto Deploy
 * 
 * Recebe push events do GitHub e faz git pull automático.
 * 
 * Configuração:
 * 1. No GitHub: Settings → Webhooks → Add webhook
 *    - Payload URL: https://api.segredounlock.com/php-backend/deploy/webhook.php
 *    - Content type: application/json
 *    - Secret: (mesmo valor de WEBHOOK_SECRET abaixo)
 *    - Events: Just the push event
 * 
 * 2. No servidor: edite WEBHOOK_SECRET abaixo com o mesmo secret do GitHub
 */

// ============================================================
// CONFIGURAÇÃO — EDITE AQUI
// ============================================================
define('WEBHOOK_SECRET', getenv('GITHUB_WEBHOOK_SECRET') ?: 'CHANGE_ME_TO_A_SECURE_SECRET');
define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__, 2)); // raiz do repo (2 níveis acima de deploy/)
define('BRANCH', getenv('DEPLOY_BRANCH') ?: 'main');
define('LOG_FILE', __DIR__ . '/deploy.log');
define('GIT_BIN', '/usr/bin/git');

// ============================================================
// FUNÇÕES
// ============================================================

function logMsg(string $msg): void {
    $line = '[' . date('Y-m-d H:i:s') . '] ' . $msg . PHP_EOL;
    file_put_contents(LOG_FILE, $line, FILE_APPEND | LOCK_EX);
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

/**
 * Verifica se o path contém um repositório Git funcional via rev-parse
 */
function isGitRepo(string $path): bool {
    $result = [];
    $exitCode = 1;
    exec(GIT_BIN . ' -C ' . escapeshellarg($path) . ' rev-parse --is-inside-work-tree 2>&1', $result, $exitCode);
    return ($exitCode === 0 && trim(implode('', $result)) === 'true');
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
if (WEBHOOK_SECRET !== 'CHANGE_ME_TO_A_SECURE_SECRET' && !verifySignature($payload, $signature)) {
    logMsg('ERROR: Assinatura inválida');
    jsonResponse(['error' => 'Assinatura inválida'], 403);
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

// Executar git pull
logMsg('DEPLOY: Iniciando git pull...');
$repoPath = realpath(REPO_PATH);
if (!$repoPath) $repoPath = REPO_PATH;

if (!isGitRepo($repoPath)) {
    logMsg("ERROR: Repositório Git não detectado em: {$repoPath} (git rev-parse falhou)");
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

// Informações do commit
$pusher = $data['pusher']['name'] ?? 'unknown';
$commitMsg = $data['head_commit']['message'] ?? 'N/A';
$commitId = substr($data['head_commit']['id'] ?? '', 0, 7);

if ($success) {
    logMsg("SUCCESS: Deploy concluído. Commit: {$commitId} por {$pusher} — {$commitMsg}");
    jsonResponse([
        'status' => 'success',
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
