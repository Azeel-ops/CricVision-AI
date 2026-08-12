import { Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Teams from "./pages/Teams";
import Players from "./pages/Players";
import HeadToHead from "./pages/HeadToHead";
import Venues from "./pages/Venues";
import AIInsights from "./pages/AIInsights";

import LiveMatches from "./pages/LiveMatches";
import MatchDetails from "./pages/MatchDetails";

import MatchArchive from "./pages/MatchArchive";
import ArchiveMatchDetails from "./pages/ArchiveMatchDetails";


function App() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Dashboard />}
      />

      <Route
        path="/teams"
        element={<Teams />}
      />

      <Route
        path="/players"
        element={<Players />}
      />

      <Route
        path="/head-to-head"
        element={<HeadToHead />}
      />

      <Route
        path="/venues"
        element={<Venues />}
      />

      <Route
        path="/live-matches"
        element={<LiveMatches />}
      />

      <Route
        path="/ai-insights"
        element={<AIInsights />}
      />

      <Route
        path="/match/:matchId/:slug"
        element={<MatchDetails />}
      />

      <Route
        path="/match-archive"
        element={<MatchArchive />}
      />

      <Route
        path="/match-archive/:matchId"
        element={<ArchiveMatchDetails />}
      />

    </Routes>
  );
}


export default App;