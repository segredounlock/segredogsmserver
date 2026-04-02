<?php
/**
 * Funções auxiliares compartilhadas pelo painel admin
 * Inclui detecção de ambiente, execução segura de comandos e fallback ZIP
 */

/**
 * Verifica se exec() está disponível
 */
function canExec(): bool {
    if (!function_exists('exec')) return false;
    $disabled = ini_get('disable_functions');
    if ($disabled && stripos($disabled, 'exec') !== false) return false;
    return true;
}

/**
 * Verifica se shell_exec() está disponível
 */
function canShellExec(): bool {
    if (!function_exists('shell_exec')) return false;
    $disabled = ini_get('disable_functions');
    if ($disabled && stripos($disabled, 'shell_exec') !== false) return false;
    return true;
}

/**
 * Verifica se podemos rodar comandos shell
 */
function canRunShellCommands(): bool {
    return canExec() || canShellExec();
}

/**
 * Executa um comando e retorna resultado real.
 * Retorna ['success' => bool, 'output' => string, 'exit_code' => int]
 * Se exec não disponível, retorna falha.
 */
function runCommand(string $cmd): array {
    if (!canExec()) {
        return [
            'success' => false,
            'output' => 'exec() está desabilitado neste servidor',
            'exit_code' => -1,
        ];
    }
    
    $result = [];
    $exitCode = -1;
    @exec($cmd . ' 2>&1', $result, $exitCode);
    $output = implode("\n", $result);
    
    return [
        'success' => ($exitCode === 0),
        'output' => $output,
        'exit_code' => $exitCode,
    ];
}

/**
 * Verifica se o Git está disponível no servidor
 */
function getGitVersion(): string {
    if (!canRunShellCommands()) return '';
    $r = runCommand(GIT_BIN . ' --version');
    return $r['success'] ? trim($r['output']) : '';
}

/**
 * Verifica se o Git pode operar (binário existe e exec funciona)
 */
function isGitAvailable(): bool {
    return getGitVersion() !== '';
}

/**
 * Verifica se o path contém um repositório Git funcional via rev-parse.
 */
function isGitRepo(string $path): bool {
    if (!isGitAvailable()) return false;
    $r = runCommand(GIT_BIN . ' -C ' . escapeshellarg($path) . ' rev-parse --is-inside-work-tree');
    return ($r['success'] && trim($r['output']) === 'true');
}

/**
 * Retorna diagnóstico completo do ambiente
 */
function getGitEnvironmentDiagnostics(): array {
    $repoPath = realpath(REPO_PATH) ?: REPO_PATH;
    
    $diag = [
        'exec_available' => canExec(),
        'shell_exec_available' => canShellExec(),
        'disabled_functions' => ini_get('disable_functions') ?: 'nenhuma',
        'git_bin' => GIT_BIN,
        'git_version' => getGitVersion(),
        'git_available' => isGitAvailable(),
        'curl_available' => function_exists('curl_init'),
        'zip_available' => class_exists('ZipArchive'),
        'repo_path' => $repoPath,
        'repo_path_exists' => is_dir($repoPath),
        'git_dir_exists' => is_dir($repoPath . '/.git'),
        'git_file_exists' => is_file($repoPath . '/.git'),
        'is_git_repo' => false,
        'deploy_mode' => 'none',
    ];
    
    if ($diag['git_available']) {
        $diag['is_git_repo'] = isGitRepo($repoPath);
    }
    
    // Determinar modo de deploy disponível
    if ($diag['git_available']) {
        $diag['deploy_mode'] = 'git';
    } elseif ($diag['curl_available'] && $diag['zip_available']) {
        $diag['deploy_mode'] = 'zip';
    } elseif ($diag['curl_available']) {
        $diag['deploy_mode'] = 'zip_no_class'; // pode usar command-line unzip
    }
    
    return $diag;
}

/**
 * Determina o modo de deploy: 'git' ou 'zip'
 */
function getDeployMode(): string {
    if (isGitAvailable()) return 'git';
    if (function_exists('curl_init')) return 'zip';
    return 'none';
}

/**
 * Mascara tokens em URLs para logging seguro
 * "https://ghp_abc123@github.com/..." → "https://***@github.com/..."
 */
function maskTokenInUrl(string $url): string {
    return preg_replace('#(https?://)([^@]+)@#', '$1***@', $url);
}

/**
 * Log seguro (mascara tokens)
 */
function safeLog(string $logFile, string $msg): void {
    $msg = maskTokenInUrl($msg);
    $line = '[' . date('Y-m-d H:i:s') . '] ' . $msg . PHP_EOL;
    file_put_contents($logFile, $line, FILE_APPEND | LOCK_EX);
}

// ============================================================
// DEPLOY VIA ZIP (fallback sem Git)
// ============================================================

/**
 * Baixa e extrai php-backend/ do repositório via ZIP da API do GitHub.
 * Funciona sem Git — só precisa de curl e ZipArchive.
 * 
 * @param string $repoFullName  Ex: "segredounlock/segredogsmserver"
 * @param string $branch        Ex: "main"
 * @param string $token         GitHub access token
 * @param string $targetPath    Onde extrair (raiz do site)
 * @param string $logFile       Arquivo de log
 * @return array ['success' => bool, 'message' => string]
 */
function deployViaZip(string $repoFullName, string $branch, string $token, string $targetPath, string $logFile): array {
    safeLog($logFile, 'ZIP-DEPLOY: Iniciando download do ZIP...');
    
    if (!function_exists('curl_init')) {
        safeLog($logFile, 'ZIP-DEPLOY ERROR: curl não disponível');
        return ['success' => false, 'message' => 'curl não disponível no servidor'];
    }
    
    // Baixar ZIP do GitHub
    $zipUrl = "https://api.github.com/repos/{$repoFullName}/zipball/{$branch}";
    $tmpZip = sys_get_temp_dir() . '/github-deploy-' . time() . '.zip';
    
    $ch = curl_init($zipUrl);
    $fp = fopen($tmpZip, 'w');
    curl_setopt_array($ch, [
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . $token,
            'Accept: application/vnd.github+json',
            'User-Agent: SegredoUnlockDeploy/1.0',
        ],
        CURLOPT_FILE => $fp,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_TIMEOUT => 120,
    ]);
    $ok = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    fclose($fp);
    
    if (!$ok || $httpCode !== 200) {
        @unlink($tmpZip);
        safeLog($logFile, "ZIP-DEPLOY ERROR: Download falhou (HTTP {$httpCode})");
        return ['success' => false, 'message' => "Download do ZIP falhou (HTTP {$httpCode})"];
    }
    
    safeLog($logFile, 'ZIP-DEPLOY: ZIP baixado (' . round(filesize($tmpZip) / 1024) . ' KB)');
    
    // Extrair
    if (!class_exists('ZipArchive')) {
        // Fallback: tentar unzip via command line
        if (canExec()) {
            $tmpDir = sys_get_temp_dir() . '/github-extract-' . time();
            $r = runCommand('unzip -o ' . escapeshellarg($tmpZip) . ' -d ' . escapeshellarg($tmpDir));
            if (!$r['success']) {
                @unlink($tmpZip);
                safeLog($logFile, 'ZIP-DEPLOY ERROR: unzip falhou: ' . $r['output']);
                return ['success' => false, 'message' => 'Falha ao extrair ZIP (unzip): ' . $r['output']];
            }
        } else {
            @unlink($tmpZip);
            safeLog($logFile, 'ZIP-DEPLOY ERROR: ZipArchive e unzip indisponíveis');
            return ['success' => false, 'message' => 'ZipArchive e unzip indisponíveis no servidor'];
        }
    } else {
        $zip = new ZipArchive();
        if ($zip->open($tmpZip) !== true) {
            @unlink($tmpZip);
            safeLog($logFile, 'ZIP-DEPLOY ERROR: Não foi possível abrir o ZIP');
            return ['success' => false, 'message' => 'Não foi possível abrir o ZIP'];
        }
        
        $tmpDir = sys_get_temp_dir() . '/github-extract-' . time();
        $zip->extractTo($tmpDir);
        $zip->close();
    }
    
    @unlink($tmpZip);
    
    // Encontrar a pasta raiz extraída (GitHub cria uma pasta com nome tipo user-repo-hash/)
    $dirs = glob($tmpDir . '/*', GLOB_ONLYDIR);
    if (empty($dirs)) {
        @rmdir($tmpDir);
        safeLog($logFile, 'ZIP-DEPLOY ERROR: Pasta raiz não encontrada no ZIP');
        return ['success' => false, 'message' => 'Estrutura do ZIP inválida'];
    }
    $extractedRoot = $dirs[0];
    
    // Verificar se existe php-backend/ dentro
    $phpBackendSrc = $extractedRoot . '/php-backend';
    if (!is_dir($phpBackendSrc)) {
        deleteDirectory($tmpDir);
        safeLog($logFile, 'ZIP-DEPLOY ERROR: pasta php-backend/ não encontrada no ZIP');
        return ['success' => false, 'message' => 'Pasta php-backend/ não encontrada no repositório'];
    }
    
    // Copiar php-backend/ para o destino (preservando arquivos de config)
    $phpBackendDest = rtrim($targetPath, '/') . '/php-backend';
    $preserveFiles = [
        'admin/github_config.json',
        'admin/config.php',
        'deploy/deploy.log',
    ];
    
    // Salvar arquivos preservados
    $preserved = [];
    foreach ($preserveFiles as $pf) {
        $fullPath = $phpBackendDest . '/' . $pf;
        if (file_exists($fullPath)) {
            $preserved[$pf] = file_get_contents($fullPath);
        }
    }
    
    // Copiar novos arquivos
    copyDirectory($phpBackendSrc, $phpBackendDest);
    
    // Restaurar preservados
    foreach ($preserved as $pf => $content) {
        $fullPath = $phpBackendDest . '/' . $pf;
        $dir = dirname($fullPath);
        if (!is_dir($dir)) mkdir($dir, 0755, true);
        file_put_contents($fullPath, $content, LOCK_EX);
    }
    
    // Limpar temp
    deleteDirectory($tmpDir);
    
    // Buscar info do último commit via API
    $commitInfo = getLatestCommitInfo($repoFullName, $branch, $token);
    
    safeLog($logFile, 'ZIP-DEPLOY SUCCESS: Deploy concluído. Commit: ' . ($commitInfo['sha'] ?? 'N/A'));
    
    return [
        'success' => true,
        'message' => 'Deploy via ZIP concluído com sucesso',
        'commit' => $commitInfo,
    ];
}

/**
 * Busca informações do último commit via API GitHub
 */
function getLatestCommitInfo(string $repoFullName, string $branch, string $token): array {
    $ch = curl_init("https://api.github.com/repos/{$repoFullName}/commits/{$branch}");
    curl_setopt_array($ch, [
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . $token,
            'Accept: application/vnd.github+json',
            'User-Agent: SegredoUnlockDeploy/1.0',
        ],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
    ]);
    $resp = curl_exec($ch);
    curl_close($ch);
    $data = json_decode($resp, true);
    
    return [
        'sha' => substr($data['sha'] ?? '', 0, 7),
        'message' => $data['commit']['message'] ?? 'N/A',
        'author' => $data['commit']['author']['name'] ?? 'N/A',
        'date' => $data['commit']['author']['date'] ?? 'N/A',
    ];
}

/**
 * Extrai "owner/repo" de uma URL do GitHub
 */
function extractRepoFullName(string $repoUrl): string {
    // https://github.com/owner/repo.git ou https://token@github.com/owner/repo.git
    if (preg_match('#github\.com[/:]([^/]+/[^/\s]+?)(?:\.git)?$#', $repoUrl, $m)) {
        return $m[1];
    }
    return '';
}

/**
 * Copia diretório recursivamente
 */
function copyDirectory(string $src, string $dst): void {
    if (!is_dir($dst)) mkdir($dst, 0755, true);
    $dir = opendir($src);
    while (($file = readdir($dir)) !== false) {
        if ($file === '.' || $file === '..') continue;
        $srcPath = $src . '/' . $file;
        $dstPath = $dst . '/' . $file;
        if (is_dir($srcPath)) {
            copyDirectory($srcPath, $dstPath);
        } else {
            copy($srcPath, $dstPath);
        }
    }
    closedir($dir);
}

/**
 * Remove diretório recursivamente
 */
function deleteDirectory(string $dir): void {
    if (!is_dir($dir)) return;
    $items = scandir($dir);
    foreach ($items as $item) {
        if ($item === '.' || $item === '..') continue;
        $path = $dir . '/' . $item;
        if (is_dir($path)) {
            deleteDirectory($path);
        } else {
            @unlink($path);
        }
    }
    @rmdir($dir);
}

/**
 * Renderiza linhas de log em HTML estruturado com tags, timestamp e cores
 */
function renderLogEntries(string $rawLog): string {
    $lines = explode("\n", $rawLog);
    $html = '';
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '') continue;

        $timestamp = '';
        $msg = $line;
        if (preg_match('/^\[([\d\-\s:]+)\]\s*/', $line, $m)) {
            $timestamp = $m[1];
            $msg = substr($line, strlen($m[0]));
        }

        $entryClass = 'log-neutral';
        $tagClass = 'log-tag-info';
        $tagLabel = 'LOG';

        if (preg_match('/^([\w\-]+):\s*/', $msg, $tm)) {
            $prefix = strtoupper($tm[1]);
            $msg = substr($msg, strlen($tm[0]));

            if (in_array($prefix, ['SUCCESS'])) {
                $entryClass = 'log-success'; $tagClass = 'log-tag-success'; $tagLabel = 'SUCCESS';
            } elseif (in_array($prefix, ['ERROR', 'FAILED'])) {
                $entryClass = 'log-error'; $tagClass = 'log-tag-error'; $tagLabel = 'ERROR';
            } elseif (in_array($prefix, ['SKIP', 'WARNING'])) {
                $entryClass = 'log-warning'; $tagClass = 'log-tag-warning'; $tagLabel = 'WARNING';
            } elseif (in_array($prefix, ['DEPLOY', 'ZIP-DEPLOY', 'WEBHOOK'])) {
                $entryClass = 'log-deploy'; $tagClass = 'log-tag-deploy'; $tagLabel = $prefix;
            } elseif (in_array($prefix, ['CMD', 'CONNECT'])) {
                $entryClass = 'log-info'; $tagClass = 'log-tag-cmd'; $tagLabel = $prefix;
            } else {
                $tagLabel = $prefix;
            }
        } else {
            if (stripos($msg, 'SUCCESS') !== false || stripos($msg, 'concluído') !== false) {
                $entryClass = 'log-success'; $tagClass = 'log-tag-success'; $tagLabel = 'OK';
            } elseif (stripos($msg, 'ERROR') !== false || stripos($msg, 'FAILED') !== false) {
                $entryClass = 'log-error'; $tagClass = 'log-tag-error'; $tagLabel = 'ERROR';
            } elseif (stripos($msg, 'deploy') !== false || stripos($msg, 'ZIP-DEPLOY') !== false) {
                $entryClass = 'log-deploy'; $tagClass = 'log-tag-deploy'; $tagLabel = 'DEPLOY';
            }
        }

        $escapedMsg = htmlspecialchars($msg);
        $escapedMsg = preg_replace('/\b([a-f0-9]{7,40})\b/', '<strong>$1</strong>', $escapedMsg);
        $escapedMsg = preg_replace('/\b(SUCCESS|Deploy concluído|concluído)\b/i', '<strong>$1</strong>', $escapedMsg);

        $html .= '<div class="log-entry ' . $entryClass . '">';
        if ($timestamp) {
            $html .= '<span class="log-timestamp">' . htmlspecialchars($timestamp) . '</span>';
        }
        $html .= '<span class="log-tag ' . $tagClass . '">' . $tagLabel . '</span>';
        $html .= '<span class="log-msg">' . $escapedMsg . '</span>';
        $html .= '</div>';
    }
    return $html ?: '<div class="log-entry log-neutral"><span class="log-msg">Nenhum log disponível.</span></div>';
}
