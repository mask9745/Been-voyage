B=localhost:8000; P=0; F=0
ok() { if [ "$2" = "$3" ]; then P=$((P+1)); else F=$((F+1)); echo "FAIL: $1 (expected '$2', got '$3')"; fi; }
D=/tmp/denotest/node_modules/.bin/deno
cd /tmp/bvtest
rm -f /tmp/j1 /tmp/j2 /tmp/j3
# 1. token is set and put in the form
curl -s -c /tmp/j1 -o /tmp/p.html $B/login
TOK=$(grep csrf /tmp/j1 | awk '{print $7}')
ok "csrf cookie is 64 hex" 64 ${#TOK}
ok "form carries same token" 1 $(grep -c "name=\"csrf\" value=\"$TOK\"" /tmp/p.html)
ok "csrf cookie HttpOnly" 1 $(grep -c "#HttpOnly_.*csrf" /tmp/j1)
# 2. refusals
L="username=emma.larsen@example.com&password=Customer@123"
ok "no token refused" 403 $(curl -s -o /dev/null -w "%{http_code}" -d "$L" $B/login)
ok "token field only refused" 403 $(curl -s -o /dev/null -w "%{http_code}" -d "$L&csrf=$TOK" $B/login)
ok "cookie only refused" 403 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/j1 -d "$L" $B/login)
ok "mismatched token refused" 403 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/j1 -d "$L&csrf=$(printf 'cd%.0s' $(seq 32))" $B/login)
ok "junk token refused" 403 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/j1 -d "$L&csrf=abc" $B/login)
ok "cross-site Origin refused" 403 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/j1 -H "Origin: http://evil.example" -d "$L&csrf=$TOK" $B/login)
ok "same-site Origin accepted" 303 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/j1 -c /tmp/j2 -H "Origin: http://localhost:8000" -d "$L&csrf=$TOK" $B/login)
# 3. session cookie flags
curl -s -b /tmp/j1 -D /tmp/h.txt -o /dev/null -d "$L&csrf=$TOK" $B/login
SC=$(grep -i "^set-cookie: session=" /tmp/h.txt)
ok "session HttpOnly" 1 $(echo "$SC" | grep -c "HttpOnly")
ok "session SameSite=Lax" 1 $(echo "$SC" | grep -c "SameSite=Lax")
ok "session Max-Age 7 days" 1 $(echo "$SC" | grep -c "Max-Age=604800")
ok "no Secure on plain http" 0 $(echo "$SC" | grep -c "Secure")
curl -s -b /tmp/j1 -D /tmp/h2.txt -o /dev/null -H "X-Forwarded-Proto: https" -d "$L&csrf=$TOK" $B/login
ok "Secure behind https proxy" 1 $(grep -i "^set-cookie: session=" /tmp/h2.txt | grep -c "Secure")
# 4. headers
curl -s -D /tmp/h3.txt -o /dev/null $B/
for h in content-security-policy x-content-type-options x-frame-options referrer-policy; do ok "header $h" 1 $(grep -ic "^$h:" /tmp/h3.txt); done
curl -s -D /tmp/h4.txt -o /dev/null $B/assets/style.css
ok "header on assets" 1 $(grep -ic "^x-content-type-options:" /tmp/h4.txt)
ok "auto-submit script served" 200 $(curl -s -o /dev/null -w "%{http_code}" $B/assets/auto-submit.js)
# 5. session persists across a restart
curl -s -c /tmp/j3 -o /dev/null $B/login; T3=$(grep csrf /tmp/j3 | awk '{print $7}')
curl -s -b /tmp/j3 -c /tmp/j3 -o /dev/null -d "$L&csrf=$T3" $B/login
ok "logged in" 200 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/j3 $B/dashboard)
pkill -f main.js; sleep 1; (nohup $D run -A main.js >/tmp/srv.log 2>&1 &); sleep 3
ok "still logged in after restart" 200 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/j3 $B/dashboard)
# 6. logout ends it for real
SESS=$(grep session /tmp/j3 | awk '{print $7}')
ok "logout" 303 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/j3 -c /tmp/j3 -d "csrf=$T3" $B/logout)
ok "old session cookie is dead after logout" 303 $(curl -s -o /dev/null -w "%{http_code}" -H "Cookie: session=$SESS" $B/dashboard)
# 7. password change ends other devices
rm -f /tmp/k1 /tmp/k2
for j in /tmp/k1 /tmp/k2; do curl -s -c $j -o /dev/null $B/login; K=$(grep csrf $j | awk '{print $7}'); curl -s -b $j -c $j -o /dev/null -d "username=noah.smith@example.com&password=Customer@123&csrf=$K" $B/login; done
K1=$(grep csrf /tmp/k1 | awk '{print $7}')
ok "device 2 logged in" 200 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/k2 $B/dashboard)
curl -s -b /tmp/k1 -c /tmp/k1 -o /dev/null -d "current=Customer@123&next=Newpass@456&confirm=Newpass@456&csrf=$K1" $B/account/password
ok "device 1 stays logged in" 200 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/k1 $B/dashboard)
ok "device 2 logged out" 303 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/k2 $B/dashboard)
# 8. brute-force throttle
rm -f /tmp/t1; curl -s -c /tmp/t1 -o /dev/null $B/login; TT=$(grep csrf /tmp/t1 | awk '{print $7}')
for i in 1 2 3 4 5; do curl -s -o /dev/null -b /tmp/t1 -d "username=mei.chen@example.com&password=wrong$i&csrf=$TT" $B/login; done
ok "6th attempt blocked" 429 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/t1 -d "username=mei.chen@example.com&password=Customer@123&csrf=$TT" $B/login)
ok "other names not blocked" 303 $(curl -s -o /dev/null -w "%{http_code}" -b /tmp/t1 -d "username=aswin&password=Aswin@123&csrf=$TT" $B/login)
echo "SECURITY PASSED $P FAILED $F"
