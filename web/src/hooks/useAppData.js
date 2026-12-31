import { useEffect, useState } from "react";
import { get } from "../services/api.js";

export default function useAppData(pid) {
  const [games, setGames] = useState(null);
  const [depth, setDepth] = useState({});
  const [log, setLog] = useState([]);
  const [cov, setCov] = useState(null);
  const [pc, setPc] = useState(null);
  const [usage, setUsage] = useState(null);
  const [odds, setOdds] = useState(null);
  const [hist, setHist] = useState(null);
  const [ins, setIns] = useState(null);
  const [pz, setPz] = useState(null);
  const [rz, setRz] = useState(null);
  const [gd, setGd] = useState(null);
  const [gp, setGp] = useState(null);
  const [gt, setGt] = useState(null);
  const [gdf, setGdf] = useState(null);
  const [vl, setVl] = useState(null);
  const [plist, setPlist] = useState(null);

  useEffect(() => {
    get("/data/schedule.json").then(setGames).catch(() => setGames([]));
    get("/data/players.json").then(setPlist).catch(() => setPlist([]));
    get("/data/depth.json").then(setDepth).catch(() => {});
    get("/data/usage.json").then(setUsage).catch(() => {});
    get("/data/coverage/defense.json").then(setCov).catch(() => {});
    get("/data/inseason/defense.json").then(setIns).catch(() => {});
    get("/data/redzone.json").then(setRz).catch(() => {});
    get("/data/gridiris/defense.json").then(setGd).catch(() => {});
    get("/data/gridiris/teams.json").then(setGt).catch(() => {});
    get("/data/gridiris/defenders.json").then(setGdf).catch(() => {});
    get("/data/value.json").then(setVl).catch(() => {});
    get("/data/odds.json").then(setOdds).catch(() => {});
    get("/data/odds_history.json").then(setHist).catch(() => {});
  }, []);

  useEffect(() => {
    setLog([]);
    setPc(null);
    setPz(null);
    setGp(null);

    if (!pid) return;

    get(`/data/logs/${pid}.json`).then(setLog).catch(() => {});
    get(`/data/coverage/players/${pid}.json`).then(setPc).catch(() => {});
    get(`/data/inseason/players/${pid}.json`).then(setPz).catch(() => {});
    get(`/data/gridiris/players/${pid}.json`).then(setGp).catch(() => {});
  }, [pid]);

  return {
    games, depth, log, cov, pc, usage, odds, hist,
    ins, pz, rz, gd, gp, gt, gdf, vl, plist
  };
}