# Bean Voyage

Coffee beans from all parts of the world, for customers in all parts of the world.
CTEC2713 team project by Dipsagar Aryal (customer management) and Aswin Dhakal (stock management).

The website is JavaScript on Deno and uses an Oracle XE database. The code is shared on GitHub, and
each of us runs our own Oracle database on our own laptop, built from the same script.

## First-time setup (each laptop, once)

1. **Install the tools**
   - Git and VS Code.
   - Deno: in PowerShell run `irm https://deno.land/install.ps1 | iex`, then close and reopen PowerShell.
   - Oracle Database 21c Express Edition (XE) for Windows from oracle.com. Remember the password you
     choose during the install.
2. **Get the code**
   ```
   cd $HOME\Documents
   git clone https://github.com/<owner>/bean-voyage.git "been voyae"
   ```
3. **Set up the database and start the site**: in the project folder, double-click `setup-oracle.cmd`
   and click **Yes** when Windows asks for administrator rights. It finds Oracle, creates the
   `beanvoyage` user, builds the tables and test data, and opens http://localhost:8000.

## Every day

```
git pull            # get your teammate's latest code
deno task serve     # start the site, then open http://localhost:8000
```

If the database has changed (a new table or column in `sql/`), run `deno task db:create` once. It
rebuilds the tables and test data, so anything you added by hand is reset.

Share your work when a feature works:

```
git add .
git commit -m "Short description of what you did"
git pull
git push
```

To avoid clashes: Dipsagar works in the customer files (`customers.js`, `admin.js`, `profile.js`,
`signup.js`) and Aswin in the stock files (`beans.js`, `stock.js`). Tell each other before changing a
shared file such as `server.js`, `render.js`, `style.css` or the SQL scripts.

## Logins (test data)

| Who | Username | Password |
| --- | --- | --- |
| Customer management | dipsagar | Dipsagar@123 |
| Stock management | aswin | Aswin@123 |
| Demo customer | emma.larsen@example.com | Customer@123 |

## If it won't connect

- Start the Oracle services: in PowerShell (as administrator) run
  `Get-Service *Oracle* | Start-Service`, wait a minute, then try again.
- Still failing: run `setup-oracle.cmd` again.
- Different database password or host: copy `config.example.properties` to `config.properties` and
  edit it. `config.properties` stays on your laptop and is never uploaded.
