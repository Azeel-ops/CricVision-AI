\# 🏏 CricVision AI



\## AI-Powered Cricket Data Analytics Platform

> **Live Demo:** [https://cricvision-ai.onrender.com](https://cricvision-ai.onrender.com)
>
> *(Free-tier note: if the server was idle for 15 minutes, the first load takes ~50 seconds to wake up.)*
>
> **One-click deploy:** [Deploy to Render](https://render.com/deploy?repo=https://github.com/Azeel-ops/CricVision-AI) (deploys the React frontend, FastAPI backend, and PostgreSQL database from `render.yaml`)



CricVision AI is a cricket analytics application designed to analyze real historical cricket data and provide statistical and AI-assisted insights for teams, players, venues, matchups, and historical matches.



The application combines a React frontend, FastAPI backend, PostgreSQL database, and Cricsheet historical cricket data.



\---



\# 📌 Version



Current Version: \*\*CricVision AI V1.0\*\*



Status: \*\*Working Development Build\*\*



\---



\# 🎯 Project Objective



The objective of CricVision AI is to transform raw cricket match data into useful and understandable analytics.



The system allows users to explore:



\- Team performance

\- Player statistics

\- Head-to-head comparisons

\- Venue analytics

\- Historical matches

\- Full historical scorecards

\- AI-based cricket insights

\- What-if match analysis

\- Player and team search



The project focuses on using real cricket data rather than manually generated match statistics.



\---



\# ✨ Main Features



\## 1. Dashboard



The dashboard provides an overview of cricket analytics and gives users quick access to the major CricVision AI modules.



\---



\## 2. Team Analytics



Users can explore team-level statistics including:



\- Matches played

\- Matches won

\- Matches lost

\- No results

\- Win percentage

\- Team performance information



\---



\## 3. Player Analytics



Users can search for cricket players and analyze available statistics such as:



\- Matches

\- Runs

\- Highest score

\- Batting average

\- Strike rate

\- Fours

\- Sixes

\- Half-centuries

\- Centuries



The application also supports available T20 and T20 International analysis.



\---



\## 4. Head-to-Head Analysis



Users can compare two cricket teams.



The module provides information such as:



\- Total matches

\- Team 1 wins

\- Team 2 wins

\- No results

\- Comparative performance



\---



\## 5. Venue Analytics



The Venue Analytics module provides historical cricket information based on match venues.



It can be used to understand how matches and scoring patterns vary across venues.



\---



\## 6. AI Insights



CricVision AI contains AI-assisted cricket analytics features for generating useful cricket insights and decision-support information.



Available V1.0 functionality includes the working AI analytics modules integrated into the application.



\---



\## 7. Match Archive



The Match Archive provides access to historical cricket matches stored in the CricVision database.



Default behaviour:



\- Displays the latest 100 historical matches.



Team search behaviour:



\- Searches the complete available database for an exact team.

\- Returns all available matches for that team.

\- Prevents similarly named teams from being mixed into exact-team results.



Example:



Searching:



India



returns exact India matches rather than automatically including teams such as India A or India Women.



\---



\## 8. Match Archive Pagination



Large historical search results are divided into pages.



Current configuration:



\- 50 matches per page

\- Previous page navigation

\- Next page navigation

\- Current page indicator

\- Total match count



This improves frontend performance when a team has a large number of historical matches.



\---



\## 9. Historical Match Details



Users can click a historical match to open its detailed match page.



Available information includes:



\- Teams

\- Match date

\- Match type

\- Venue

\- Winner

\- Toss winner

\- Toss decision

\- Match ID

\- Historical source file



\---



\## 10. Full Historical Scorecard



CricVision AI processes the original Cricsheet delivery data to generate formatted scorecards.



\### Batting statistics



The scorecard can display:



\- Batter

\- Runs

\- Balls

\- Fours

\- Sixes

\- Strike rate

\- Dismissal information



\### Bowling statistics



The scorecard can display:



\- Bowler

\- Overs

\- Runs conceded

\- Wickets

\- Economy rate



\### Innings information



The application also calculates:



\- Total runs

\- Wickets

\- Overs

\- Extras

\- Innings score



These values are derived from the available historical match data.



\---



\## 11. Original JSON Verification



Historical matches provide a:



\*\*View Original JSON\*\*



option.



This allows the original Cricsheet match file to be inspected for data verification.



The JSON access is read-only through the backend.



\---



\## 12. Global Search



The top search bar can be used to search supported:



\- Teams

\- Players



The application redirects the user to the relevant analytics section.



\---



\## 13. Notifications



CricVision AI V1.0 includes a notification dropdown providing application-related information and shortcuts.



The notification system avoids presenting unsupported live-match counts as real-time information.



\---



\## 14. Administrator Interface



The top navigation contains an Administrator/Profile interface.



V1.0 provides basic:



\- Profile information

\- Project information



Full authentication is not implemented in V1.0 and therefore the application does not present a fake login/logout system.



\---



\# 🗄️ Data Source



Historical cricket data is based on \*\*Cricsheet JSON datasets\*\*.



The application processes match information including:



\- Teams

\- Players

\- Venues

\- Toss information

\- Match results

\- Innings

\- Overs

\- Deliveries

\- Runs

\- Wickets



Historical match information is also stored and queried through PostgreSQL.



\---



\# 🛠️ Technology Stack



\## Frontend



\- React

\- Vite

\- JavaScript

\- React Router

\- React Icons

\- CSS



\## Backend



\- Python

\- FastAPI

\- SQLAlchemy

\- Uvicorn



\## Database



\- PostgreSQL

\- pgAdmin



\## Data



\- Cricsheet JSON cricket datasets



\---



\# 📂 Project Structure



```text

CricVision-AI

│

├── backend

│   ├── api

│   ├── utils

│   ├── main.py

│   └── database.py

│

├── frontend

│   ├── src

│   │   ├── components

│   │   ├── pages

│   │   ├── styles

│   │   └── App.jsx

│   │

│   └── package.json

│

├── datasets

│   └── cricksheet

│

└── README.md



🚀 How to Run CricVision AI (Unified Single URL)

CricVision AI now serves the React frontend, FastAPI backend, and PostgreSQL-connected API from **one single URL**:

```text
http://127.0.0.1:8083
```

Step 1 — Configure `.env`

Make sure PostgreSQL is running and `.env` in the project root defines `DATABASE_URL` (see `.env.example`):

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/cricvision_db
```

Step 2 — Start Unified Server

From the project root (`C:\Users\User\OneDrive\Desktop\CricVision-AI`), run:

```powershell
.\start.ps1
```

This automatically:
1. Checks that `DATABASE_URL` is configured
2. Checks whether PostgreSQL is running
3. Builds the React frontend (`frontend/dist`) if missing or outdated (pass `-Rebuild` to force)
4. Starts FastAPI serving both the UI and `/api/*` endpoints at `http://127.0.0.1:8083`

Useful URLs:
- Application: `http://127.0.0.1:8083`
- API Health & DB Status: `http://127.0.0.1:8083/api/health`
- API Docs: `http://127.0.0.1:8083/docs`

*(Optional development mode with hot reload: run `.\start.ps1` in one terminal and `npm run dev` inside `frontend/` in another — Vite proxies `/api` to `http://127.0.0.1:8083`.)*

### 🌐 Deploy Public Single URL (Render + PostgreSQL)

To share a live working URL from your GitHub repository (instead of localhost):

1. Push this repository (including `Dockerfile` and `render.yaml`) to GitHub: `https://github.com/Azeel-ops/CricVision-AI`.
2. Open [Render](https://render.com), click **New + → Blueprint**, and select your `CricVision-AI` GitHub repo.
3. Render automatically creates:
   - **`cricvision-ai`**: one Docker web service serving both the React frontend and FastAPI `/api/*` backend.
   - **`cricvision-db`**: a managed PostgreSQL database auto-linked via `DATABASE_URL`.
4. (Optional) Add `CRICLIVE_API_KEY` and `BIGBALLS_API_KEY` in the Render service **Environment** settings for live matches.
5. Copy your local PostgreSQL data into Render's `cricvision-db` (using the **External Database URL** from Render):

   ```powershell
   & "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe" -h 127.0.0.1 -U postgres -d cricvision_db -Fc -f cricvision_db.dump
   & "C:\Program Files\PostgreSQL\17\bin\pg_restore.exe" --no-owner --no-acl -d "RENDER_EXTERNAL_DATABASE_URL" cricvision_db.dump
   ```

6. Delete `cricvision_db.dump` when finished (do not commit database dumps).
7. Open the generated `https://...onrender.com` URL and paste it at the top of this README so anyone viewing your GitHub repo can open the live app in one click!

*(Note: Because the raw `datasets/cricksheet` JSON folder is ~3.7 GB and excluded from git/Docker, `/api/stats` automatically falls back to counting rows in PostgreSQL `matches`. Aggregated analytics, AI Insights, What-If, Teams, Players, Venues, Head-to-Head, and Match Archive search all run from PostgreSQL; raw ball-by-ball JSON scorecards require the local JSON files.)*



🧪 V1.0 Testing

The following major modules were functionally tested during V1.0 development:



Dashboard



Teams



Players



Head-to-Head



Venues



AI Insights



Match Archive



Exact team search



Pagination



Historical match details



Historical batting scorecards



Historical bowling scorecards



Original JSON access



Global search



Notifications



Administrator/Profile interface



The application was also tested after completely stopping and restarting both the backend and frontend.



💾 Backup

A V1.0 application checkpoint should be maintained separately from the development version.



Example:





CricVision-AI

CricVision-AI-V1.0-Backup

A separate PostgreSQL backup should also be maintained for:





cricvision\_db

⚠️ V1.0 Limitations

CricVision AI V1.0 focuses primarily on reliable historical cricket analytics.



Some advanced capabilities are intentionally reserved for future development.



These may include:



Reliable live cricket integration



Continuous live match updates



Advanced live scorecards



Improved live bowling information



Larger data-pipeline improvements



Production authentication



Mobile optimization



Advanced predictive models



🔮 Future Development

Future versions of CricVision AI can expand the platform with:



Live cricket data integration



Automated match synchronization



Advanced machine-learning predictions



Improved What-If simulation



Coach-oriented analytics



Player comparison tools



Advanced venue intelligence



Larger historical dataset processing



Mobile support



Production deployment



Authentication and user accounts



🎓 Project Purpose

CricVision AI is being developed as an academic cricket data analytics project demonstrating the practical integration of:



Data analytics



Artificial intelligence



Cricket statistics



Backend APIs



Database systems



Frontend development



Real-world sports data



🏏 CricVision AI V1.0

From cricket data to meaningful decisions.

