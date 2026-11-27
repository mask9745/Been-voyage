B=localhost:8000; PASS=0; FAIL=0
T=$(printf 'ab%.0s' $(seq 32))
c() { local extra=(-b "csrf=$T"); case " $* " in *" -d "*) extra+=(-d "csrf=$T");; *" -X POST "*) extra+=(-d "csrf=$T");; esac; curl -s -o /tmp/body.html -w "%{http_code}" "${extra[@]}" "$@"; }
ok() { if [ "$2" = "$3" ]; then PASS=$((PASS+1)); else FAIL=$((FAIL+1)); echo "FAIL: $1 (expected $2, got $3)"; fi; }
has() { if grep -q -- "$2" /tmp/body.html; then PASS=$((PASS+1)); else FAIL=$((FAIL+1)); echo "FAIL: $1 (missing: $2)"; fi; }
rm -f /tmp/a.txt /tmp/d.txt /tmp/ana.txt /tmp/ana2.txt /tmp/emma.txt

ok "home" 200 $(c $B/); ok "css" 200 $(c $B/assets/style.css); ok "signup page" 200 $(c $B/signup); ok "login page" 200 $(c $B/login); ok "404" 404 $(c $B/nothing)
ok "profile no login" 303 $(c $B/profile); ok "admin no login" 303 $(c $B/admin); ok "stock no login" 303 $(c $B/stock)
# sign up validation
ok "weak pw" 400 $(c -d "firstName=Ana&lastName=Diaz&email=ana@example.com&regionID=1&password=abc" $B/signup); has "weak pw msg" "at least 8 characters"
ok "bad email" 400 $(c -d "firstName=Ana&lastName=Diaz&email=nope&regionID=1&password=Passw0rd1" $B/signup); has "bad email msg" "valid email"
ok "bad name" 400 $(c -d "firstName=A1&lastName=Diaz&email=ana@example.com&regionID=1&password=Passw0rd1" $B/signup); has "bad name msg" "First name must be"
ok "no region" 400 $(c -d "firstName=Ana&lastName=Diaz&email=ana@example.com&regionID=&password=Passw0rd1" $B/signup); has "no region msg" "choose your region"
ok "fake region" 400 $(c -d "firstName=Ana&lastName=Diaz&email=ana@example.com&regionID=99&password=Passw0rd1" $B/signup); has "fake region msg" "listed regions"
ok "dup email" 400 $(c -d "firstName=Ana&lastName=Diaz&email=EMMA.larsen@example.com&regionID=1&password=Passw0rd1" $B/signup); has "dup msg (signup wording)" "already registered. Try logging in"
ok "valid sign up" 303 $(c -c /tmp/ana.txt -d "firstName=Ana&lastName=Diaz&email=Ana@Example.com&regionID=2&password=Passw0rd1" $B/signup)
ok "profile" 200 $(c -b /tmp/ana.txt $B/profile); has "name" "Ana Diaz"; has "email lowercased" "ana@example.com"; has "region" "North America"
ok "edit page" 200 $(c -b /tmp/ana.txt $B/profile/edit)
ok "edit clash" 400 $(c -b /tmp/ana.txt -d "firstName=Ana&lastName=Diaz&email=emma.larsen@example.com&regionID=2" $B/profile/edit); has "clash msg (own wording)" "registered to another account"
ok "edit valid" 303 $(c -b /tmp/ana.txt -d "firstName=Anna&lastName=Diaz&email=anna.d@example.com&regionID=3" $B/profile/edit)
ok "profile new" 200 $(c -b /tmp/ana.txt $B/profile); has "new name" "Anna Diaz"; has "new region" "Asia"
# login
ok "wrong pw" 401 $(c -d "username=anna.d@example.com&password=wrong" $B/login)
ok "old email" 401 $(c -d "username=ana@example.com&password=Passw0rd1" $B/login)
ok "new email login" 303 $(c -c /tmp/ana2.txt -d "username=anna.d@example.com&password=Passw0rd1" $B/login)
ok "closed omar" 403 $(c -d "username=omar.hassan@example.com&password=Customer@123" $B/login); has "closed msg" "account is closed"
ok "emma login" 303 $(c -c /tmp/emma.txt -d "username=emma.larsen@example.com&password=Customer@123" $B/login)
ok "emma profile" 200 $(c -b /tmp/emma.txt $B/profile); has "emma name" "Emma Larsen"; has "emma orders" "Dispatched"
ok "emma no admin" 403 $(c -b /tmp/emma.txt $B/admin); ok "emma no stock" 403 $(c -b /tmp/emma.txt $B/stock); ok "emma no other customer" 403 $(c -b /tmp/emma.txt "$B/admin/customers/view?id=2")
# separate staff passwords
ok "dip w/ aswin pw" 401 $(c -d "username=dipsagar&password=Aswin@123" $B/login); ok "aswin w/ dip pw" 401 $(c -d "username=aswin&password=Dipsagar@123" $B/login)
ok "dip login" 303 $(c -c /tmp/d.txt -d "username=dipsagar&password=Dipsagar@123" $B/login); ok "aswin login" 303 $(c -c /tmp/a.txt -d "username=aswin&password=Aswin@123" $B/login)
ok "aswin no admin" 403 $(c -b /tmp/a.txt $B/admin); ok "dip no stock" 403 $(c -b /tmp/d.txt $B/stock); ok "dip no add bean" 403 $(c -b /tmp/d.txt -d "x=1" $B/stock/beans/new)
# admin list/filter/find
ok "admin list" 200 $(c -b /tmp/d.txt $B/admin); has "count" "customers in total"
ok "filter region 1" 200 $(c -b /tmp/d.txt "$B/admin?region=1"); has "region 1 count" "3 customers match"
ok "filter closed" 200 $(c -b /tmp/d.txt "$B/admin?status=closed"); has "omar" "Omar Hassan"
ok "find chen" 200 $(c -b /tmp/d.txt "$B/admin?q=chen"); has "chen" "Mei Chen"
ok "find none" 200 $(c -b /tmp/d.txt "$B/admin?q=zzzz"); has "none msg" "No customers match your filter"
ok "sql-ish search" 200 $(c -b /tmp/d.txt "$B/admin?q=%27%20OR%201%3D1%20--")
# admin add/edit/close/anonymise
ok "admin add" 303 $(c -b /tmp/d.txt -d "firstName=Zoe&lastName=Park&email=zoe@example.com&regionID=4&password=Passw0rd9" $B/admin/customers/new)
ok "admin add dup" 400 $(c -b /tmp/d.txt -d "firstName=Zoe&lastName=Park&email=zoe@example.com&regionID=4&password=Passw0rd9" $B/admin/customers/new); has "admin dup wording" "That email is already registered\."
ID=$(curl -s -b /tmp/d.txt "$B/admin?q=zoe" | grep -o 'view?id=[0-9]*' | head -1 | cut -d= -f2)
ok "admin view" 200 $(c -b /tmp/d.txt "$B/admin/customers/view?id=$ID"); has "zoe page" "Zoe Park"
ok "admin edit" 303 $(c -b /tmp/d.txt -d "firstName=Zoe&lastName=Park-Lee&email=zoe@example.com&regionID=1&password=" "$B/admin/customers/edit?id=$ID")
ok "admin edit bad pw" 400 $(c -b /tmp/d.txt -d "firstName=Zoe&lastName=Park-Lee&email=zoe@example.com&regionID=1&password=abc" "$B/admin/customers/edit?id=$ID")
ok "admin edit new pw" 303 $(c -b /tmp/d.txt -d "firstName=Zoe&lastName=Park-Lee&email=zoe@example.com&regionID=1&password=NewPass12" "$B/admin/customers/edit?id=$ID")
ok "zoe logs in with new pw" 303 $(c -d "username=zoe@example.com&password=NewPass12" $B/login)
ok "admin close" 303 $(c -b /tmp/d.txt -d "id=$ID" $B/admin/customers/close)
ok "closed zoe blocked" 403 $(c -d "username=zoe@example.com&password=NewPass12" $B/login)
ok "view unknown id" 404 $(c -b /tmp/d.txt "$B/admin/customers/view?id=999")
ok "anonymise emma" 303 $(c -b /tmp/d.txt -d "id=1" $B/admin/customers/anonymise)
ok "emma kept" 200 $(c -b /tmp/d.txt "$B/admin/customers/view?id=1"); has "anon name" "Anonymised Customer"; has "anon email" "deleted_1@anon.invalid"; has "orders kept" "Dispatched"
ok "emma cannot login" 401 $(c -d "username=emma.larsen@example.com&password=Customer@123" $B/login)
ok "anna closes own" 303 $(c -b /tmp/ana2.txt -X POST $B/profile/close); ok "anna session ended" 303 $(c -b /tmp/ana2.txt $B/profile); ok "anna blocked" 403 $(c -d "username=anna.d@example.com&password=Passw0rd1" $B/login)
# stock
ok "stock list" 200 $(c -b /tmp/a.txt $B/stock); has "8 beans" "8 beans in total"
ok "find ken" 200 $(c -b /tmp/a.txt "$B/stock?q=ken"); has "kenya" "Kenya AA"
ok "filter asia" 200 $(c -b /tmp/a.txt "$B/stock?region=3"); has "asia 4" "4 beans match"
ok "filter organic" 200 $(c -b /tmp/a.txt "$B/stock?organic=yes"); has "organic 3" "3 beans match"
ok "filter low" 200 $(c -b /tmp/a.txt "$B/stock?stock=low"); has "guatemala" "Guatemala Antigua"; has "low badge" "badge-low"
ok "filter out" 200 $(c -b /tmp/a.txt "$B/stock?stock=out"); has "none" "No beans match"
P="beanName=Peru+Chanchamayo&originCountry=Peru&pricePer250g=8.40&stockQuantity=20&harvestDate=2026-05-20&regionIDs=1&regionIDs=2"
ok "empty name" 400 $(c -b /tmp/a.txt -d "beanName=&originCountry=Peru&pricePer250g=8&stockQuantity=1&harvestDate=2026-05-20&regionIDs=1" $B/stock/beans/new); has "msg" "required"
ok "price 0" 400 $(c -b /tmp/a.txt -d "beanName=Peru+X&originCountry=Peru&pricePer250g=0&stockQuantity=1&harvestDate=2026-05-20&regionIDs=1" $B/stock/beans/new)
ok "price 3dp" 400 $(c -b /tmp/a.txt -d "beanName=Peru+X&originCountry=Peru&pricePer250g=8.123&stockQuantity=1&harvestDate=2026-05-20&regionIDs=1" $B/stock/beans/new)
ok "stock blank" 400 $(c -b /tmp/a.txt -d "beanName=Peru+X&originCountry=Peru&pricePer250g=8&stockQuantity=&harvestDate=2026-05-20&regionIDs=1" $B/stock/beans/new)
ok "stock neg" 400 $(c -b /tmp/a.txt -d "beanName=Peru+X&originCountry=Peru&pricePer250g=8&stockQuantity=-5&harvestDate=2026-05-20&regionIDs=1" $B/stock/beans/new)
ok "fake date" 400 $(c -b /tmp/a.txt -d "beanName=Peru+X&originCountry=Peru&pricePer250g=8&stockQuantity=1&harvestDate=2026-02-30&regionIDs=1" $B/stock/beans/new)
ok "future date" 400 $(c -b /tmp/a.txt -d "beanName=Peru+X&originCountry=Peru&pricePer250g=8&stockQuantity=1&harvestDate=2999-01-01&regionIDs=1" $B/stock/beans/new)
ok "no region" 400 $(c -b /tmp/a.txt -d "beanName=Peru+X&originCountry=Peru&pricePer250g=8&stockQuantity=1&harvestDate=2026-05-20" $B/stock/beans/new); has "msg" "at least one region"
ok "region 99" 400 $(c -b /tmp/a.txt -d "beanName=Peru+X&originCountry=Peru&pricePer250g=8&stockQuantity=1&harvestDate=2026-05-20&regionIDs=99" $B/stock/beans/new); has "msg" "only the listed regions"
ok "dup bean" 400 $(c -b /tmp/a.txt -d "beanName=kenya+aa&originCountry=KENYA&pricePer250g=8&stockQuantity=1&harvestDate=2026-05-20&regionIDs=1" $B/stock/beans/new); has "msg" "already exists"
ok "add Peru" 303 $(c -b /tmp/a.txt -d "$P&isOrganic=1" $B/stock/beans/new)
BID=$(curl -s -b /tmp/a.txt "$B/stock?q=peru" | grep -o 'edit?id=[0-9]*' | head -1 | cut -d= -f2)
ok "edit page" 200 $(c -b /tmp/a.txt "$B/stock/beans/edit?id=$BID"); has "name prefilled" 'value="Peru Chanchamayo"'; has "region 1 ticked" 'value="1" checked'; has "organic ticked" 'name="isOrganic" value="1" checked'
ok "edit valid" 303 $(c -b /tmp/a.txt -d "beanName=Peru+Chanchamayo&originCountry=Peru&pricePer250g=9.25&stockQuantity=4&harvestDate=2026-05-20&regionIDs=3" "$B/stock/beans/edit?id=$BID")
ok "list after edit" 200 $(c -b /tmp/a.txt "$B/stock?q=peru"); has "price" "9.25"; has "asia" "Asia"; has "low" "badge-low"
ok "edit clash" 400 $(c -b /tmp/a.txt -d "beanName=Kenya+AA&originCountry=Kenya&pricePer250g=9&stockQuantity=4&harvestDate=2026-05-20&regionIDs=3" "$B/stock/beans/edit?id=$BID")
ok "edit own name unchanged (no self-clash)" 303 $(c -b /tmp/a.txt -d "beanName=Peru+Chanchamayo&originCountry=Peru&pricePer250g=9.25&stockQuantity=4&harvestDate=2026-05-20&regionIDs=3" "$B/stock/beans/edit?id=$BID")
ok "edit unknown" 404 $(c -b /tmp/a.txt "$B/stock/beans/edit?id=999")
ok "delete never-ordered" 303 $(c -b /tmp/a.txt -d "id=$BID" $B/stock/beans/delete)
ok "gone" 200 $(c -b /tmp/a.txt "$B/stock?q=peru"); has "gone" "No beans match"
ok "delete ordered bean -> retire" 303 $(c -b /tmp/a.txt -d "id=1" $B/stock/beans/delete)
ok "retired state" 200 $(c -b /tmp/a.txt "$B/stock?q=ethiopia"); has "kept" "Ethiopia Yirgacheffe"; has "no regions" "none (retired)"; has "out" "out of stock"
ok "retired notice" 200 $(c -b /tmp/a.txt "$B/stock?notice=retired"); has "text" "retired instead of deleted"
ok "delete unknown id" 303 $(c -b /tmp/a.txt -d "id=999" $B/stock/beans/delete)
echo "PASSED $PASS, FAILED $FAIL"
