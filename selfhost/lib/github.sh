#!/usr/bin/env bash
# A credencial fica na entrada do curl, nunca nos argumentos ou na URL.
github_get() {
  local path="$1" accept="${2:-application/vnd.github+json}" token="${UPDATE_GITHUB_TOKEN:-}"
  [[ "$path" =~ ^/repos/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/releases(/latest|/assets/[0-9]+)$ ]] || die "Caminho GitHub inválido."
  [[ "$token" =~ ^[A-Za-z0-9_]*$ ]] || die "Token GitHub inválido."
  {
    printf 'header = "Accept: %s"\n' "$accept"
    if [[ -n "$token" ]]; then printf 'header = "Authorization: Bearer %s"\n' "$token"; fi
  } | curl --config - -fsSL --max-time 300 "https://api.github.com$path"
}

github_asset_id() {
  local release="$1" name="$2"
  jq -er --arg name "$name" '[.assets[] | select(.name == $name)] | if length == 1 then .[0].id else error("Anexo ausente ou duplicado") end' <<< "$release"
}