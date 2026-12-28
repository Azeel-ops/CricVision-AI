-- ============================================================
-- CricVision AI - Sample Demo Seed Data (Fictional Demo Only)
-- Contains NO real personal data. Run after database/schema.sql.
-- Safe to re-run (uses ON CONFLICT DO NOTHING).
-- Note: For full real historical stats, restore your own local
--       cricvision_db dump instead of using this demo file.
-- ============================================================

-- Teams (4 demo teams)
INSERT INTO teams (team_name) VALUES
    ('India'),
    ('Australia'),
    ('England'),
    ('South Africa')
ON CONFLICT (team_name) DO NOTHING;

-- Venues (4 demo venues)
INSERT INTO venues (venue_name) VALUES
    ('Demo National Stadium'),
    ('Demo Harbor Oval'),
    ('Demo Heritage Ground'),
    ('Demo Highveld Park')
ON CONFLICT (venue_name) DO NOTHING;

INSERT INTO venue_stats (venue_name, matches, average_first_innings_score, highest_total, lowest_total, teams_played) VALUES
    ('Demo National Stadium', 42, 174.50, 224, 118, 8),
    ('Demo Harbor Oval', 36, 166.20, 212, 109, 7),
    ('Demo Heritage Ground', 28, 161.80, 205, 112, 6),
    ('Demo Highveld Park', 24, 179.40, 231, 125, 6)
ON CONFLICT (venue_name) DO NOTHING;

-- Fictional Demo Players (12 per team for India & Australia so XI builders work)
INSERT INTO players (player_name) VALUES
    ('Demo Batter IN 1'), ('Demo Batter IN 2'), ('Demo Batter IN 3'), ('Demo Batter IN 4'),
    ('Demo Allrounder IN 5'), ('Demo Allrounder IN 6'), ('Demo Keeper IN 7'), ('Demo Bowler IN 8'),
    ('Demo Bowler IN 9'), ('Demo Bowler IN 10'), ('Demo Bowler IN 11'), ('Demo Reserve IN 12'),
    ('Demo Batter AU 1'), ('Demo Batter AU 2'), ('Demo Batter AU 3'), ('Demo Batter AU 4'),
    ('Demo Allrounder AU 5'), ('Demo Allrounder AU 6'), ('Demo Keeper AU 7'), ('Demo Bowler AU 8'),
    ('Demo Bowler AU 9'), ('Demo Bowler AU 10'), ('Demo Bowler AU 11'), ('Demo Reserve AU 12')
ON CONFLICT (player_name) DO NOTHING;

-- Player-to-Team mappings (T20I and T20)
INSERT INTO player_team_map (player_name, team_name) VALUES
    ('Demo Batter IN 1', 'India'), ('Demo Batter IN 2', 'India'), ('Demo Batter IN 3', 'India'), ('Demo Batter IN 4', 'India'),
    ('Demo Allrounder IN 5', 'India'), ('Demo Allrounder IN 6', 'India'), ('Demo Keeper IN 7', 'India'), ('Demo Bowler IN 8', 'India'),
    ('Demo Bowler IN 9', 'India'), ('Demo Bowler IN 10', 'India'), ('Demo Bowler IN 11', 'India'), ('Demo Reserve IN 12', 'India'),
    ('Demo Batter AU 1', 'Australia'), ('Demo Batter AU 2', 'Australia'), ('Demo Batter AU 3', 'Australia'), ('Demo Batter AU 4', 'Australia'),
    ('Demo Allrounder AU 5', 'Australia'), ('Demo Allrounder AU 6', 'Australia'), ('Demo Keeper AU 7', 'Australia'), ('Demo Bowler AU 8', 'Australia'),
    ('Demo Bowler AU 9', 'Australia'), ('Demo Bowler AU 10', 'Australia'), ('Demo Bowler AU 11', 'Australia'), ('Demo Reserve AU 12', 'Australia')
ON CONFLICT (player_name, team_name) DO NOTHING;

INSERT INTO player_team_map_t20 (player_name, team_name)
SELECT player_name, team_name FROM player_team_map
ON CONFLICT (player_name, team_name) DO NOTHING;

-- Batting stats (T20 overall)
INSERT INTO player_stats (
    player_name, matches, innings, runs, balls_faced, highest_score,
    batting_average, strike_rate, fours, sixes, fifties, hundreds, ducks
) VALUES
    ('Demo Batter IN 1', 85, 82, 2650, 1890, 108, 36.81, 140.21, 240, 96, 18, 2, 3),
    ('Demo Batter IN 2', 78, 76, 2340, 1610, 94, 34.41, 145.34, 210, 102, 16, 0, 4),
    ('Demo Batter IN 3', 92, 88, 3120, 2240, 112, 42.16, 139.29, 278, 88, 26, 2, 2),
    ('Demo Batter IN 4', 64, 60, 1980, 1320, 89, 38.08, 150.00, 175, 91, 14, 0, 2),
    ('Demo Allrounder IN 5', 70, 58, 1420, 980, 74, 29.58, 144.90, 118, 67, 8, 0, 3),
    ('Demo Allrounder IN 6', 62, 50, 1050, 750, 62, 26.25, 140.00, 88, 49, 4, 0, 2),
    ('Demo Keeper IN 7', 58, 52, 1390, 990, 79, 30.22, 140.40, 126, 52, 7, 0, 3),
    ('Demo Bowler IN 8', 60, 25, 340, 260, 36, 17.00, 130.77, 29, 14, 0, 0, 2),
    ('Demo Bowler IN 9', 54, 18, 180, 155, 24, 12.86, 116.13, 16, 6, 0, 0, 3),
    ('Demo Bowler IN 10', 48, 15, 120, 110, 19, 10.91, 109.09, 10, 3, 0, 0, 4),
    ('Demo Bowler IN 11', 52, 14, 95, 98, 16, 9.50, 96.94, 8, 2, 0, 0, 5),
    ('Demo Reserve IN 12', 30, 28, 760, 540, 72, 30.40, 140.74, 68, 29, 5, 0, 1),
    ('Demo Batter AU 1', 80, 78, 2510, 1740, 104, 35.86, 144.25, 232, 105, 17, 1, 3),
    ('Demo Batter AU 2', 74, 72, 2190, 1520, 91, 33.69, 144.08, 198, 92, 14, 0, 4),
    ('Demo Batter AU 3', 84, 80, 2740, 1980, 106, 38.59, 138.38, 245, 79, 21, 1, 2),
    ('Demo Batter AU 4', 60, 56, 1760, 1210, 84, 35.20, 145.45, 156, 78, 12, 0, 2),
    ('Demo Allrounder AU 5', 68, 56, 1380, 940, 78, 29.36, 146.81, 112, 72, 7, 0, 3),
    ('Demo Allrounder AU 6', 58, 48, 990, 705, 65, 25.38, 140.43, 81, 46, 3, 0, 2),
    ('Demo Keeper AU 7', 55, 50, 1280, 910, 75, 29.09, 140.66, 115, 48, 6, 0, 3),
    ('Demo Bowler AU 8', 56, 22, 290, 225, 31, 16.11, 128.89, 24, 12, 0, 0, 2),
    ('Demo Bowler AU 9', 50, 17, 165, 140, 22, 12.69, 117.86, 15, 5, 0, 0, 3),
    ('Demo Bowler AU 10', 46, 14, 110, 102, 17, 11.00, 107.84, 9, 3, 0, 0, 4),
    ('Demo Bowler AU 11', 49, 12, 85, 89, 14, 8.50, 95.51, 7, 2, 0, 0, 4),
    ('Demo Reserve AU 12', 28, 26, 710, 505, 69, 29.58, 140.59, 64, 27, 4, 0, 1)
ON CONFLICT (player_name) DO NOTHING;

-- Batting stats (T20I)
INSERT INTO player_stats_t20i (
    player_name, matches, innings, runs, balls_faced, highest_score,
    batting_average, strike_rate, fours, sixes, fifties, hundreds, ducks
)
SELECT
    player_name, matches, innings, runs, balls_faced, highest_score,
    batting_average, strike_rate, fours, sixes, fifties, hundreds, ducks
FROM player_stats
ON CONFLICT (player_name) DO NOTHING;

-- Bowling stats (T20 overall)
INSERT INTO player_bowling_stats_t20 (
    player_name, matches, balls_bowled, runs_conceded, wickets,
    economy_rate, bowling_average, bowling_strike_rate
) VALUES
    ('Demo Allrounder IN 5', 70, 960, 1248, 52, 7.80, 24.00, 18.46),
    ('Demo Allrounder IN 6', 62, 840, 1064, 46, 7.60, 23.13, 18.26),
    ('Demo Bowler IN 8', 60, 1320, 1540, 78, 7.00, 19.74, 16.92),
    ('Demo Bowler IN 9', 54, 1188, 1445, 68, 7.30, 21.25, 17.47),
    ('Demo Bowler IN 10', 48, 1080, 1296, 61, 7.20, 21.25, 17.70),
    ('Demo Bowler IN 11', 52, 1140, 1387, 64, 7.30, 21.67, 17.81),
    ('Demo Allrounder AU 5', 68, 924, 1232, 48, 8.00, 25.67, 19.25),
    ('Demo Allrounder AU 6', 58, 792, 1029, 41, 7.80, 25.10, 19.32),
    ('Demo Bowler AU 8', 56, 1260, 1512, 72, 7.20, 21.00, 17.50),
    ('Demo Bowler AU 9', 50, 1104, 1361, 61, 7.40, 22.31, 18.10),
    ('Demo Bowler AU 10', 46, 1008, 1260, 56, 7.50, 22.50, 18.00),
    ('Demo Bowler AU 11', 49, 1068, 1353, 58, 7.60, 23.33, 18.41)
ON CONFLICT (player_name) DO NOTHING;

-- Bowling stats (T20I)
INSERT INTO player_bowling_stats_t20i (
    player_name, matches, balls_bowled, runs_conceded, wickets,
    economy_rate, bowling_average, bowling_strike_rate
)
SELECT
    player_name, matches, balls_bowled, runs_conceded, wickets,
    economy_rate, bowling_average, bowling_strike_rate
FROM player_bowling_stats_t20
ON CONFLICT (player_name) DO NOTHING;

-- Historical demo matches (men's T20 so Team Analytics, H2H, AI Prediction, What-If, Archive work)
INSERT INTO matches (
    match_date, venue_name, team1, team2, winner, toss_winner, toss_decision,
    match_type, source_file, gender
) VALUES
    ('2026-01-05', 'Demo National Stadium', 'India', 'Australia', 'India', 'India', 'bat', 'T20', 'demo_001.json', 'male'),
    ('2026-01-08', 'Demo Harbor Oval', 'Australia', 'India', 'Australia', 'Australia', 'field', 'T20', 'demo_002.json', 'male'),
    ('2026-01-12', 'Demo National Stadium', 'India', 'Australia', 'India', 'Australia', 'bat', 'T20', 'demo_003.json', 'male'),
    ('2026-01-15', 'Demo Heritage Ground', 'India', 'England', 'India', 'India', 'field', 'T20', 'demo_004.json', 'male'),
    ('2026-01-19', 'Demo Heritage Ground', 'England', 'India', 'England', 'England', 'bat', 'T20', 'demo_005.json', 'male'),
    ('2026-01-22', 'Demo National Stadium', 'India', 'England', 'India', 'England', 'field', 'T20', 'demo_006.json', 'male'),
    ('2026-01-26', 'Demo Highveld Park', 'South Africa', 'India', 'India', 'South Africa', 'bat', 'T20', 'demo_007.json', 'male'),
    ('2026-01-29', 'Demo Highveld Park', 'South Africa', 'India', 'South Africa', 'India', 'field', 'T20', 'demo_008.json', 'male'),
    ('2026-02-02', 'Demo Harbor Oval', 'Australia', 'England', 'Australia', 'Australia', 'bat', 'T20', 'demo_009.json', 'male'),
    ('2026-02-05', 'Demo Heritage Ground', 'England', 'Australia', 'Australia', 'England', 'field', 'T20', 'demo_010.json', 'male'),
    ('2026-02-09', 'Demo Harbor Oval', 'Australia', 'South Africa', 'South Africa', 'Australia', 'bat', 'T20', 'demo_011.json', 'male'),
    ('2026-02-12', 'Demo Highveld Park', 'South Africa', 'Australia', 'Australia', 'South Africa', 'field', 'T20', 'demo_012.json', 'male'),
    ('2026-02-16', 'Demo Heritage Ground', 'England', 'South Africa', 'England', 'England', 'bat', 'T20', 'demo_013.json', 'male'),
    ('2026-02-19', 'Demo Highveld Park', 'South Africa', 'England', 'South Africa', 'England', 'field', 'T20', 'demo_014.json', 'male'),
    ('2026-02-23', 'Demo National Stadium', 'India', 'Australia', 'Australia', 'India', 'bat', 'T20', 'demo_015.json', 'male'),
    ('2026-02-26', 'Demo Harbor Oval', 'Australia', 'India', 'India', 'Australia', 'bat', 'T20', 'demo_016.json', 'male'),
    ('2026-03-02', 'Demo National Stadium', 'India', 'South Africa', 'India', 'South Africa', 'field', 'T20', 'demo_017.json', 'male'),
    ('2026-03-05', 'Demo Heritage Ground', 'England', 'India', 'India', 'England', 'bat', 'T20', 'demo_018.json', 'male'),
    ('2026-03-09', 'Demo Harbor Oval', 'Australia', 'England', 'England', 'Australia', 'field', 'T20', 'demo_019.json', 'male'),
    ('2026-03-12', 'Demo Highveld Park', 'South Africa', 'Australia', 'South Africa', 'South Africa', 'bat', 'T20', 'demo_020.json', 'male'),
    ('2026-03-16', 'Demo National Stadium', 'India', 'Australia', NULL, 'India', 'bat', 'T20', 'demo_021.json', 'male'),
    ('2026-03-19', 'Demo Heritage Ground', 'England', 'South Africa', 'England', 'South Africa', 'bat', 'T20', 'demo_022.json', 'male'),
    ('2026-03-23', 'Demo National Stadium', 'India', 'England', 'India', 'India', 'bat', 'T20', 'demo_023.json', 'male'),
    ('2026-03-26', 'Demo Harbor Oval', 'Australia', 'South Africa', 'Australia', 'South Africa', 'field', 'T20', 'demo_024.json', 'male')
ON CONFLICT (source_file) DO NOTHING;
