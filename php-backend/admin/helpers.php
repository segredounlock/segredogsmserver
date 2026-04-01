<?php
/**
 * Funções auxiliares compartilhadas pelo painel admin
 */

/**
 * Verifica se o path contém um repositório Git funcional via rev-parse.
 * Mais robusto que is_dir($path . '/.git') para sparse checkout e setups especiais.
 */
function isGitRepo(string $path): bool {
    $result = [];
    $exitCode = 1;
    exec(GIT_BIN . ' -C ' . escapeshellarg($path) . ' rev-parse --is-inside-work-tree 2>&1', $result, $exitCode);
    return ($exitCode === 0 && trim(implode('', $result)) === 'true');
}
