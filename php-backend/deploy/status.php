<?php
/**
 * Status do Deploy — Mostra último commit e logs recentes
 * 
 * Acesse: https://api.segredounlock.com/php-backend/deploy/status.php
 */

define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__, 2));
define('LOG_FILE', __DIR__ . '/deploy.log');
define('GIT_BIN', '/usr/bin/git');

header('Content-Type: application/json');

$repoPath = realpath(REPO_PATH);
if (!$repoPath) $repoPath = REPO_PATH;

$info = [
    'server_time' => date('Y-m-d H:i:s T'),
    'repo_path' => $repoPath,
    'repo_found' => false,
    'git_dir' => null,
    'current_commit' => null,
    'current_branch' => null,
    'last_pull' => null,
    'recent_logs' => [],
];

// Verificar repo via git rev-parse (mais robusto que is_dir .git)
$checkResult = [];
$checkExit = 1;
exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' rev-parse --is-inside-work-tree 2>&1', $checkResult, $checkExit);

if ($checkExit === 0 && trim(implode('', $checkResult)) === 'true') {
    $info['repo_found'] = true;

    // Git dir
    $gitDirResult = [];
    exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' rev-parse --git-dir 2>&1', $gitDirResult);
    $info['git_dir'] = trim(implode('', $gitDirResult));

    $commit = trim(shell_exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' log -1 --format="%h — %s (%cr)" 2>/dev/null') ?: '');
    $info['current_commit'] = $commit ?: 'N/A';

    $branch = trim(shell_exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' rev-parse --abbrev-ref HEAD 2>/dev/null') ?: '');
    $info['current_branch'] = $branch ?: 'N/A';

    $lastPull = trim(shell_exec(GIT_BIN . ' -C ' . escapeshellarg($repoPath) . ' log -1 --format="%ci" 2>/dev/null') ?: '');
    $info['last_pull'] = $lastPull ?: 'N/A';
} else {
    $info['git_check_error'] = trim(implode(' ', $checkResult));
}

// Últimas 20 linhas do log
if (file_exists(LOG_FILE)) {
    $lines = file(LOG_FILE, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $info['recent_logs'] = array_slice($lines, -20);
}

echo json_encode($info, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
