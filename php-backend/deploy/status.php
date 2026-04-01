<?php
/**
 * Status do Deploy — Diagnóstico completo do ambiente
 */

if (!defined('REPO_PATH')) define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__, 2));
if (!defined('LOG_FILE'))  define('LOG_FILE', __DIR__ . '/deploy.log');
if (!defined('GIT_BIN'))   define('GIT_BIN', '/usr/bin/git');

// Carregar helpers se disponíveis
$helpersFile = dirname(__DIR__) . '/admin/helpers.php';
$configFile = dirname(__DIR__) . '/admin/config.php';
$hasHelpers = false;
if (file_exists($configFile) && file_exists($helpersFile)) {
    require_once $configFile;
    require_once $helpersFile;
    $hasHelpers = true;
}

header('Content-Type: application/json');

$repoPath = realpath(REPO_PATH) ?: REPO_PATH;

$info = [
    'server_time' => date('Y-m-d H:i:s T'),
    'repo_path' => $repoPath,
    'repo_found' => false,
    'git_dir' => null,
    'current_commit' => null,
    'current_branch' => null,
    'last_pull' => null,
    'deploy_mode' => 'unknown',
    'environment' => [],
    'recent_logs' => [],
];

if ($hasHelpers) {
    // Usar helpers robustos
    $diag = getGitEnvironmentDiagnostics();
    $info['environment'] = [
        'exec_available' => $diag['exec_available'],
        'shell_exec_available' => $diag['shell_exec_available'],
        'git_available' => $diag['git_available'],
        'git_version' => $diag['git_version'],
        'curl_available' => $diag['curl_available'],
        'zip_available' => $diag['zip_available'],
        'deploy_mode' => $diag['deploy_mode'],
    ];
    $info['deploy_mode'] = $diag['deploy_mode'];
    $info['repo_found'] = $diag['is_git_repo'];
    
    // Config salvo
    $ghConfigFile = dirname(__DIR__) . '/admin/github_config.json';
    if (file_exists($ghConfigFile)) {
        $ghConfig = json_decode(file_get_contents($ghConfigFile), true) ?: [];
        $info['deploy_mode'] = $ghConfig['deploy_mode'] ?? $diag['deploy_mode'];
        $info['repo_configured'] = !empty($ghConfig['repo_url']);
        
        // ZIP deploy: considerar repo_found=true se configurado e último deploy teve sucesso
        if (!$info['repo_found'] && $info['deploy_mode'] === 'zip' && !empty($ghConfig['repo_url'])) {
            if (file_exists(LOG_FILE)) {
                $logContent = file_get_contents(LOG_FILE);
                if (strpos($logContent, 'ZIP-DEPLOY SUCCESS') !== false || strpos($logContent, 'conectado com sucesso') !== false) {
                    $info['repo_found'] = true;
                    $info['git_dir'] = 'N/A (ZIP mode)';
                    $info['current_branch'] = $ghConfig['branch'] ?? 'main';
                    if (preg_match('/Commit:\s*([a-f0-9]+)/', $logContent, $m)) {
                        $info['current_commit'] = $m[1] . ' (via ZIP)';
                    }
                }
            }
        }
    }
    
    if ($diag['is_git_repo']) {
        $r = runCommand(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' rev-parse --git-dir');
        $info['git_dir'] = trim($r['output']);
        
        $r = runCommand(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' log -1 --format="%h — %s (%cr)"');
        $info['current_commit'] = $r['success'] ? trim($r['output']) : 'N/A';
        
        $r = runCommand(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' rev-parse --abbrev-ref HEAD');
        $info['current_branch'] = $r['success'] ? trim($r['output']) : 'N/A';
        
        $r = runCommand(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' log -1 --format="%ci"');
        $info['last_pull'] = $r['success'] ? trim($r['output']) : 'N/A';
    }
} else {
    // Fallback sem helpers
    $info['environment'] = ['helpers_loaded' => false];
    
    $checkResult = [];
    $checkExit = 1;
    @exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' rev-parse --is-inside-work-tree 2>&1', $checkResult, $checkExit);
    
    if ($checkExit === 0 && trim(implode('', $checkResult)) === 'true') {
        $info['repo_found'] = true;
        $info['current_commit'] = trim(@shell_exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' log -1 --format="%h — %s (%cr)" 2>/dev/null') ?: 'N/A');
        $info['current_branch'] = trim(@shell_exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' rev-parse --abbrev-ref HEAD 2>/dev/null') ?: 'N/A');
    }
}

// Últimas 20 linhas do log
if (file_exists(LOG_FILE)) {
    $lines = file(LOG_FILE, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $info['recent_logs'] = array_slice($lines, -20);
}

echo json_encode($info, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
