# PurpleChess Website

A community website for the **PurpleChess** Chess.com club, providing club information, rules, resources, staff details, rankings, membership data, and community links.

## **Live website:** [https://liamlesser.github.io/PurpleChess/](https://liamlesser.github.io/PurpleChess/)

## **PurpleChess Chess.com club:** [https://www.chess.com/club/purplechess](https://www.chess.com/club/purplechess)

---

## Overview

PurpleChess is a responsive, browser-based website hosted with GitHub Pages. It presents the PurpleChess community and integrates live information from the public Chess.com API.

The repository is primarily made with HTML and CSS, with JavaScript used for live statistics, the responsive sidebar, leaderboard calculations, and page interactions.

## Features

- Live PurpleChess club member count
- Monthly and cumulative member statistics
- PurpleChess member improvement leaderboard
- Chess.com club and Discord links
- Club rules and frequently asked questions
- Community resources and wiki pages
- Staff information
- Club application information
- Store page
- Changelog
- Responsive desktop and mobile sidebar
- Remembered sidebar collapse state
- Loading screen and copy-to-clipboard interactions
- Live updates of Chess.com club data
- Live Supabase forums, threads, and comments, including staff-restricted reports and appeals

## Main Pages

| Page | Description |
| --- | --- |
| `index.html` | Main PurpleChess landing page |
| `PurpleChess - Wiki.html` | PurpleChess wiki and reference information |
| `PurpleChess - Rules.html` | Community and club rules |
| `PurpleChess - FAQ.html` | Frequently asked questions |
| `PurpleChess - Resources.html` | Useful chess and PurpleChess resources |
| `PurpleChess - Staff.html` | Staff and team information |
| `PurpleChess - Apply.html` | Staff or community application page |
| `PurpleChess - Store.html` | PurpleChess store information |
| `PurpleChess - Changelog.html` | Website and community changes |
| `PurpleChess Practice Stats.html` | Practice and ranking statistics |
| `Improved.html` | Members who recorded the largest rapid-rating gains |
| `forums.html` | Live community discussions, accounts, and comments |

## Live Chess.com Integration

The website connects to the public Chess.com API.

From the API, it can retrieve:

- The current club member count
- Weekly, monthly, and all-time club member activity
- Member join timestamps
- Member ratings and Chess.com leagues
- Monthly game archives
- Rated rapid-rating improvements

The home page refreshes its club statistics every five minutes. If a live request fails, the page reports the issue without replacing the most recent successful data.

## Improved Member Leaderboard

The improved leaderboard compares two consecutive completed calendar months:

1. It gets the PurpleChess club roster.
2. It retrieves the previous month's game archive.
3. It retrieves the latest completed month's game archive.
4. It compares each member's latest rated rapid rating.
5. It ranks members with the largest positive rapid-rating gains.
6. It displays the top three members.

The leaderboard also shows:

- Rapid-rating gain
- Number of games played in the selected month
- Chess.com league
- Bullet, blitz, rapid, daily, and Chess960 daily ratings
- Direct links to Chess.com member profiles

API requests include timeouts and retry handling for temporary Chess.com errors.

## Technologies

- HTML5
- CSS
- Vanilla JavaScript
- Chart.js
- Google Fonts
- Chess.com public API
- Supabase Auth, Database, and Realtime
- GitHub Pages

No backend server or build process is required.

## Project Structure

```text
PurpleChess/
├── index.html
├── Improved.html
├── improved.js
├── forums.js
├── supabase/forums.sql
├── sidebar.js
├── README.md
├── PurpleChessLogo.png
├── PurpleChessWordmark.png
├── DiscordLogo.svg
├── PurpleChess - Apply.html
├── PurpleChess - Changelog.html
├── PurpleChess - FAQ.html
├── PurpleChess - Resources.html
├── PurpleChess - Rules.html
├── PurpleChess - Staff.html
├── PurpleChess - Store.html
├── PurpleChess - Wiki.html
├── PurpleChess Practice Stats.html
├── PurpleChess_files/
├── PurpleChess - Apply_files/
├── PurpleChess - Changelog_files/
├── PurpleChess - FAQ_files/
├── PurpleChess - Resources_files/
├── PurpleChess - Rules_files/
├── PurpleChess - Staff_files/
├── PurpleChess - Store_files/
├── PurpleChess - Wiki_files/
└── PurpleChess Practice Stats_files/
```

Each HTML page has a corresponding `_files` directory containing exported CSS, scripts, fonts, and images.

## Running Locally

Because this is a static website, no Vercel backend is required. Serve it over HTTP rather than opening the HTML file with a `file://` URL; Supabase modules and authentication redirects need a web origin.

1. Clone the repository:

```bash
git clone https://github.com/LiamLesser/PurpleChess.git
cd PurpleChess
```

2. Start a local server:

```bash
python -m http.server 8000
```

3. Visit:

```text
http://localhost:8000
```

The same static site can be hosted on GitHub Pages or another static host.

## Forum Setup

The forum page uses the Supabase project URL and publishable (or legacy anon) key in `forums.js`. These are browser-safe values; never put a Supabase `service_role` or secret key, or the database password, in website code.

To enable forum creation and comments:

1. In Supabase, open **SQL Editor**, run `supabase/forums.sql`, and confirm it completes successfully. It seeds the existing sections, migrates existing content, adds the forum subheading field, and configures Row Level Security and Realtime. Run it again when applying forum updates; only staff and the owner can create section forums and posts.
2. In **Authentication → URL Configuration**, set the Site URL to `https://liamlesser.github.io/PurpleChess/` and add these Redirect URLs:
   - `https://liamlesser.github.io/PurpleChess/forums.html`
   - `http://localhost:8000/forums.html`
   - `http://localhost:8765/forums.html` (if using the port 8765 preview)
3. Keep the Email provider enabled in **Authentication → Sign In / Providers**. If email confirmation is on, users must confirm their email before signing in.
4. New forum accounts must enter a Chess.com username. Signup checks that it is a current PurpleChess club member and uses the Chess.com profile avatar on posts, comments, and the forum account panel. Existing users without a linked Chess.com profile must sign in and complete the profile-link form before posting.
5. To make a user staff, have them create and confirm a forum account, then run this in the Supabase SQL Editor, replacing the email with their account email:

   ```sql
   insert into public.forum_staff (user_id)
   select id from auth.users where email = 'staff@example.com'
   on conflict (user_id) do nothing;
   ```

   The staff badge appears beside their name, and staff can delete forums, threads, and comments. The database enforces staff-only deletion regardless of the interface. To remove staff access, run:

   ```sql
   delete from public.forum_staff
   where user_id = (select id from auth.users where email = 'staff@example.com');
   ```

6. Serve the site over HTTP locally (for example, `python -m http.server 8000`) or deploy it to GitHub Pages. Open a forum to view its posts; staff and the owner can create posts, and signed-in members with a verified PurpleChess Chess.com profile can comment. Bug-report and appeal forums are visible only to their author and authorized staff.

Main sections contain forums created by staff or the owner. Each forum contains posts, also created by staff or the owner; signed-in members can comment. Rerun `supabase/forums.sql` after deploying this update to add the post subheading field and enforce the creation permissions in existing databases.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature or documentation branch.
3. Make the changes.
4. Test the website locally.
5. Open a pull request describing the update.

When changing a page:

- Keep its navigation consistent with `sidebar.js`.
- Preserve the existing PurpleChess visual style.
- Test desktop and mobile layouts.
- Verify any Chess.com API changes.
- Keep external and relative links working on GitHub Pages.

## Community Links

- **Website:** [PurpleChess Website](https://liamlesser.github.io/PurpleChess/)
- **Chess.com:** [PurpleChess Club](https://www.chess.com/club/purplechess)
- **Discord:** [discord.gg/purplechess](https://discord.gg/purplechess)
- **Repository:** [PurpleChess on GitHub](https://github.com/LiamLesser/PurpleChess)

## License

A license has not been specified for this repository. Copyright and reuse terms should be confirmed with the repository owner before redistributing or reusing the project substantially.

---

© PurpleChess
