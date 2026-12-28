-- ============================================================
-- CricVision AI - PostgreSQL Schema (All 11 Tables)
-- Safe to run multiple times (uses IF NOT EXISTS).
-- ============================================================

CREATE TABLE IF NOT EXISTS teams (
    id SERIAL PRIMARY KEY,
    team_name VARCHAR(150) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS players (
    id SERIAL PRIMARY KEY,
    player_name VARCHAR(150) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS venues (
    id SERIAL PRIMARY KEY,
    venue_name VARCHAR(255) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS matches (
    id SERIAL PRIMARY KEY,
    match_date DATE,
    venue_name VARCHAR(255),
    team1 VARCHAR(150),
    team2 VARCHAR(150),
    winner VARCHAR(150),
    toss_winner VARCHAR(150),
    toss_decision VARCHAR(50),
    match_type VARCHAR(50),
    source_file VARCHAR(255) UNIQUE,
    gender VARCHAR(20)
);

CREATE INDEX IF NOT EXISTS idx_matches_date ON matches (match_date DESC);
CREATE INDEX IF NOT EXISTS idx_matches_team1 ON matches (team1);
CREATE INDEX IF NOT EXISTS idx_matches_team2 ON matches (team2);
CREATE INDEX IF NOT EXISTS idx_matches_type_gender ON matches (match_type, gender);

CREATE TABLE IF NOT EXISTS venue_stats (
    id SERIAL PRIMARY KEY,
    venue_name VARCHAR(255) UNIQUE NOT NULL,
    matches INTEGER DEFAULT 0,
    average_first_innings_score NUMERIC(10, 2) DEFAULT 0,
    highest_total INTEGER DEFAULT 0,
    lowest_total INTEGER DEFAULT 0,
    teams_played INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS player_stats (
    id SERIAL PRIMARY KEY,
    player_name VARCHAR(150) UNIQUE NOT NULL,
    matches INTEGER DEFAULT 0,
    innings INTEGER DEFAULT 0,
    runs INTEGER DEFAULT 0,
    balls_faced INTEGER DEFAULT 0,
    highest_score INTEGER DEFAULT 0,
    batting_average NUMERIC(10, 2) DEFAULT 0,
    strike_rate NUMERIC(10, 2) DEFAULT 0,
    fours INTEGER DEFAULT 0,
    sixes INTEGER DEFAULT 0,
    fifties INTEGER DEFAULT 0,
    hundreds INTEGER DEFAULT 0,
    ducks INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS player_stats_t20i (
    id SERIAL PRIMARY KEY,
    player_name VARCHAR(150) UNIQUE NOT NULL,
    matches INTEGER DEFAULT 0,
    innings INTEGER DEFAULT 0,
    runs INTEGER DEFAULT 0,
    balls_faced INTEGER DEFAULT 0,
    highest_score INTEGER DEFAULT 0,
    batting_average NUMERIC(10, 2) DEFAULT 0,
    strike_rate NUMERIC(10, 2) DEFAULT 0,
    fours INTEGER DEFAULT 0,
    sixes INTEGER DEFAULT 0,
    fifties INTEGER DEFAULT 0,
    hundreds INTEGER DEFAULT 0,
    ducks INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS player_bowling_stats_t20 (
    id SERIAL PRIMARY KEY,
    player_name VARCHAR(150) UNIQUE NOT NULL,
    matches INTEGER DEFAULT 0,
    balls_bowled INTEGER DEFAULT 0,
    runs_conceded INTEGER DEFAULT 0,
    wickets INTEGER DEFAULT 0,
    economy_rate NUMERIC(10, 2) DEFAULT 0,
    bowling_average NUMERIC(10, 2) DEFAULT 0,
    bowling_strike_rate NUMERIC(10, 2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS player_bowling_stats_t20i (
    id SERIAL PRIMARY KEY,
    player_name VARCHAR(150) UNIQUE NOT NULL,
    matches INTEGER DEFAULT 0,
    balls_bowled INTEGER DEFAULT 0,
    runs_conceded INTEGER DEFAULT 0,
    wickets INTEGER DEFAULT 0,
    economy_rate NUMERIC(10, 2) DEFAULT 0,
    bowling_average NUMERIC(10, 2) DEFAULT 0,
    bowling_strike_rate NUMERIC(10, 2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS player_team_map (
    player_name VARCHAR(150) NOT NULL,
    team_name VARCHAR(150) NOT NULL,
    PRIMARY KEY (player_name, team_name)
);

CREATE TABLE IF NOT EXISTS player_team_map_t20 (
    player_name VARCHAR(150) NOT NULL,
    team_name VARCHAR(150) NOT NULL,
    PRIMARY KEY (player_name, team_name)
);
