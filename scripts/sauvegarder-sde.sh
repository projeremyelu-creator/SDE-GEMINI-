#!/usr/bin/env bash
set -euo pipefail
umask 077

if [[ $# != 1 ]]; then
  printf 'Usage: %s DOSSIER_PRIVE\n' "$0" >&2
  exit 2
fi
: "${SDE_DB_URL:?URL de connexion Supabase requise}"
: "${SDE_S3_ENDPOINT:?Endpoint S3 Supabase requis}"
: "${SDE_S3_REGION:?Région S3 Supabase requise}"
: "${SDE_S3_PROFILE:?Profil AWS privé requis}"

for outil in supabase aws tar sha256sum; do
  command -v "$outil" >/dev/null || { printf 'Outil manquant: %s\n' "$outil" >&2; exit 2; }
done

destination=$(cd -- "$1" && pwd)
projet=$(git -C "$(dirname "$0")" rev-parse --show-toplevel 2>/dev/null || true)
if [[ -n "$projet" && ( "$destination" == "$projet" || "$destination" == "$projet/"* ) ]]; then
  printf 'Utilisez un dossier privé situé hors du dépôt Git.\n' >&2
  exit 2
fi

date_utc=$(date -u +%Y%m%dT%H%M%SZ)
archive="$destination/SDE-Gestion-$date_utc.tar.gz"
if [[ -e "$archive" ]]; then
  printf 'Une archive porte déjà ce nom.\n' >&2
  exit 2
fi
travail=$(mktemp -d "$destination/.sde-backup.XXXXXXXX")
trap 'rm -rf -- "$travail"' EXIT
mkdir -p "$travail"/{base,fichiers}

supabase db dump --db-url "$SDE_DB_URL" --role-only -f "$travail/base/roles.sql"
supabase db dump --db-url "$SDE_DB_URL" -f "$travail/base/schema.sql"
supabase db dump --db-url "$SDE_DB_URL" --data-only --use-copy \
  -x storage.buckets_vectors -x storage.vector_indexes -f "$travail/base/donnees.sql"

for bucket in photos bibliotheque avatars-profil; do
  mkdir -p "$travail/fichiers/$bucket"
  aws --profile "$SDE_S3_PROFILE" --region "$SDE_S3_REGION" --endpoint-url "$SDE_S3_ENDPOINT" \
    s3 sync "s3://$bucket/" "$travail/fichiers/$bucket" --only-show-errors
done

(
  cd -- "$travail"
  find base fichiers -type f -print0 | sort -z | xargs -0 -r sha256sum > SHA256SUMS
  sha256sum -c --quiet SHA256SUMS
  tar -czf archive.tar.gz base fichiers SHA256SUMS
  tar -tzf archive.tar.gz >/dev/null
)
mv -- "$travail/archive.tar.gz" "$archive"
printf 'Archive vérifiée : %s\n' "$archive"
