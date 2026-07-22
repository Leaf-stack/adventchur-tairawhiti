"use client";
import { useState } from "react";
import { STOPS, DECOY, checkUnlock, letterSlots, finaleTease } from "@/lib/quest";

// ── Demo/pilot version ──
// For the manual pilot, "movementLogged" and "weekIsLive" are simple booleans.
// In the real build these come from Airtable (host flips weeks live; movement
// confirmed against the Activities table). The unlock LOGIC is identical —
// this file already enforces the true AND-gate and the finale protection.

export default function Quest() {
  // In production, explorerCode + progress load from Airtable by signup.
  // For the pilot demo we let the user type their code and simulate progress.
  const [explorerCode, setExplorerCode] = useState("");
  const [started, setStarted] = useState(false);
  const [unlocked, setUnlocked] = useState<number[]>([]);
  const [entry, setEntry] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const currentWeek = unlocked.length + 1;
  const collected = unlocked.map(
    (w) => STOPS.find((s) => s.week === w)!.hiddenLetter
  );
  const slots = letterSlots(collected);
  const allDone = unlocked.length === STOPS.length;

  function attempt() {
    // Pilot demo: assume host has set the week live and movement is logged,
    // so the meaningful gate here is the code. (Real build passes the true
    // Airtable values instead of `true`.)
    const res = checkUnlock({
      week: currentWeek,
      enteredCode: entry,
      explorerCode,
      movementLogged: true,
      weekIsLive: true,
    });
    if (res.ok) {
      setUnlocked([...unlocked, currentWeek]);
      setEntry("");
      setMsg(null);
    } else {
      setMsg(res.reason || "Try again.");
    }
  }

  if (!started) {
    return (
      <div className="wrap">
        <div className="postmark">TAIRĀWHITI · No.01</div>
        <h1 style={{ textAlign: "center", fontSize: 40, marginBottom: 6 }}>
          Adventchur
        </h1>
        <div className="tagline">Out there is better.</div>
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Enter your Explorer Code</h3>
          <p className="muted" style={{ marginBottom: 18 }}>
            It came with your welcome pack and every clue email — something like{" "}
            <strong>GIS042</strong>.
          </p>
          <input
            className="input"
            placeholder="GIS042"
            value={explorerCode}
            onChange={(e) => setExplorerCode(e.target.value.toUpperCase())}
            style={{ marginBottom: 16 }}
          />
          <button
            className="btn"
            disabled={!explorerCode.trim()}
            onClick={() => setStarted(true)}
          >
            Start exploring
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap">
      <div className="postmark">TAIRĀWHITI · No.01 · {explorerCode}</div>
      <h1 style={{ textAlign: "center", fontSize: 32, marginBottom: 30 }}>
        Your map so far
      </h1>

      {/* ── Animated assembling map ── */}
      <div className="map-stage">
        {STOPS.map((s) => (
          <img
            key={s.mapPieceId}
            className={`map-piece ${unlocked.includes(s.week) ? "shown" : ""}`}
            src={`/map/${s.mapPieceId}.png`}
            alt=""
          />
        ))}
      </div>

      {/* ── Letter slots (build the DECOY) ── */}
      <div className="card">
        <p className="muted" style={{ textAlign: "center", marginBottom: 4 }}>
          Letters collected
        </p>
        <div className="slots">
          {slots.map((ch, i) => (
            <div key={i} className={`slot ${ch !== "_" ? "filled" : ""}`}>
              {ch !== "_" ? ch : ""}
            </div>
          ))}
        </div>
        {collected.length > 0 && collected.length < 5 && (
          <p className="muted" style={{ textAlign: "center" }}>
            Keep going — they're starting to spell something.
          </p>
        )}
      </div>

      {/* ── Progress ── */}
      <div className="card">
        {STOPS.map((s) => {
          const done = unlocked.includes(s.week);
          return (
            <div key={s.week} className="progress-row">
              <div className={`dot ${done ? "done" : "todo"}`}>{s.week}</div>
              <div style={{ flex: 1 }}>
                <strong>{done ? s.name : `Week ${s.week}`}</strong>
                {!done && s.week === currentWeek && (
                  <span className="muted"> — up next</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Unlock entry OR finale tease ── */}
      {!allDone ? (
        <div className="card">
          <h3 style={{ marginBottom: 8 }}>Unlock Week {currentWeek}</h3>
          <p className="muted" style={{ marginBottom: 16 }}>
            Found the stop? Enter your code plus the letter you found —
            like <strong>{explorerCode}-O</strong>.
          </p>
          <input
            className="input"
            placeholder={`${explorerCode}-?`}
            value={entry}
            onChange={(e) => setEntry(e.target.value.toUpperCase())}
            style={{ marginBottom: 14 }}
          />
          <button className="btn" onClick={attempt} disabled={!entry.trim()}>
            Unlock my map piece
          </button>
          {msg && (
            <p style={{ color: "#b23", marginTop: 12, fontSize: 14 }}>{msg}</p>
          )}
        </div>
      ) : (
        <div className="tease">{finaleTease(collected)}</div>
      )}
    </div>
  );
}
