#!/usr/bin/env bash
# SECURITY.md 9.8: every scanner exception has a reason and an end date, and none has expired.
# Checks .trivyignore.yaml, osv-scanner.toml, and `nosemgrep` comments in the code. Needs only bash, awk and grep.
#   bash check-security-exceptions.sh [dir]        (default: the current directory)
set -u
cd "${1:-.}" || exit 2
today=$(date -u +%Y-%m-%d); fail=0
bad() { printf 'FAIL %s\n' "$1"; fail=1; }

if [ -f .trivyignore.yaml ]; then
  awk -v today="$today" '
    function flush() { if (id != "") { if (!st) print "FAIL .trivyignore.yaml: " id " has no statement (the reason)"; if (!ex) print "FAIL .trivyignore.yaml: " id " has no expired_at"; else if (ex < today) print "FAIL .trivyignore.yaml: " id " expired on " ex } }
    /^[[:space:]]*#/ { next }
    /^[[:space:]]*-[[:space:]]*id:/ { flush(); id=$0; sub(/.*id:[[:space:]]*/, "", id); st=0; ex=""; next }
    /^[[:space:]]*statement:[[:space:]]*[^[:space:]]/ { st=1 }
    /^[[:space:]]*expired_at:/ { ex=$0; sub(/.*expired_at:[[:space:]]*/, "", ex); gsub(/["\047 ]/, "", ex) }
    END { flush() }' .trivyignore.yaml | while IFS= read -r l; do echo "$l"; done > /tmp/sec-exc.$$
  grep -q '^FAIL' /tmp/sec-exc.$$ && { cat /tmp/sec-exc.$$; fail=1; }; rm -f /tmp/sec-exc.$$
fi

if [ -f osv-scanner.toml ]; then
  awk -v today="$today" '
    function flush() { if (inblk) { if (!rs) print "FAIL osv-scanner.toml: " id " has no reason"; if (!iu) print "FAIL osv-scanner.toml: " id " has no ignoreUntil"; else if (iu < today) print "FAIL osv-scanner.toml: " id " expired on " iu } }
    /^[[:space:]]*#/ { next }
    /^\[\[IgnoredVulns\]\]/ { flush(); inblk=1; id="(entry)"; rs=0; iu=""; next }
    /^[[:space:]]*id[[:space:]]*=/ { id=$0; sub(/.*=[[:space:]]*/, "", id); gsub(/"/, "", id) }
    /^[[:space:]]*reason[[:space:]]*=[[:space:]]*"[^"]+/ { rs=1 }
    /^[[:space:]]*ignoreUntil[[:space:]]*=/ { iu=$0; sub(/.*=[[:space:]]*/, "", iu); gsub(/["\047 ]/, "", iu); iu=substr(iu,1,10) }
    END { flush() }' osv-scanner.toml > /tmp/sec-exc.$$
  grep -q '^FAIL' /tmp/sec-exc.$$ && { cat /tmp/sec-exc.$$; fail=1; }; rm -f /tmp/sec-exc.$$
fi

# nosemgrep comments must carry a reason after " -- "
while IFS= read -r hit; do bad "nosemgrep without a reason (add ' -- why'): $hit"; done < <(
  grep -rnE 'nosemgrep' --include='*' . 2>/dev/null | grep -vE '(^|/)(node_modules|vendor|\.git|semgrep)/' | grep -vE 'nosemgrep(:[[:space:]]*[^[:space:]]+)?[[:space:]]+--[[:space:]]*[^[:space:]]' | grep -v 'check-security-exceptions.sh' )

[ $fail -eq 0 ] && echo "ok   security exceptions: all have a reason and an end date" 
exit $fail
