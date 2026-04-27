import { useState, useEffect } from "react";

const GOAL = 120;

const QUICK_FOODS = [
  { name: "Vegan scoop", protein: 27, emoji: "💚" },
  { name: "Tofu firme (100g)", protein: 8, emoji: "🧱" },
  { name: "Tempeh (100g)", protein: 19, emoji: "🟫" },
  { name: "Edamame (1/2 tz)", protein: 9, emoji: "🫛" },
  { name: "Lentejas (1/2 tz)", protein: 9, emoji: "🫘" },
  { name: "Garbanzos (1/2 tz)", protein: 7, emoji: "🟡" },
  { name: "Seitan (100g)", protein: 25, emoji: "🌾" },
  { name: "Mantequilla maní (2 cdas)", protein: 8, emoji: "🥜" },
  { name: "Leche soya (1 tz)", protein: 7, emoji: "🥛" },
  { name: "Hemp seeds (3 cdas)", protein: 10, emoji: "🌿" },
];

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(key) {
  const [y, m, d] = key.split("-");
  const months = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  return `${parseInt(d)} ${months[parseInt(m)-1]}`;
}

function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export default function ProteinTracker() {
  const [entries, setEntries] = useState({});
  const [view, setView] = useState("today"); // today | week
  const [foodName, setFoodName] = useState("");
  const [protein, setProtein] = useState("");
  const [added, setAdded] = useState(false);
  const [goal, setGoal] = useState(GOAL);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("protein_entries");
      if (saved) setEntries(JSON.parse(saved));
      const savedGoal = localStorage.getItem("protein_goal");
      if (savedGoal) setGoal(parseInt(savedGoal));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("protein_entries", JSON.stringify(entries));
    } catch {}
  }, [entries]);

  const today = todayKey();
  const todayEntries = entries[today] || [];
  const todayTotal = todayEntries.reduce((s, e) => s + e.protein, 0);
  const pct = Math.min(100, Math.round((todayTotal / goal) * 100));

  function addEntry(name, p) {
    if (!name || !p || isNaN(p) || p <= 0) return;
    const newEntry = { id: Date.now(), name, protein: parseFloat(p), time: new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }) };
    setEntries(prev => ({ ...prev, [today]: [...(prev[today] || []), newEntry] }));
    setFoodName("");
    setProtein("");
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  const [copied, setCopied] = useState(false);

  function copyForNotion() {
    const lines = todayEntries.map(e => `- ${e.name}: ${e.protein}g`).join("\n");
    const text = `🌱 Proteína ${today}\nTotal: ${todayTotal}g / ${goal}g\n\n${lines}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function removeEntry(id) {
    setEntries(prev => ({ ...prev, [today]: (prev[today] || []).filter(e => e.id !== id) }));
  }

  const days = getLast7Days();
  const weekTotals = days.map(d => ({ key: d, total: (entries[d] || []).reduce((s, e) => s + e.protein, 0) }));
  const weekMax = Math.max(...weekTotals.map(d => d.total), goal);

  const ringColor = pct >= 100 ? "#4ade80" : pct >= 70 ? "#facc15" : "#f87171";

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f13",
      color: "#f0ede8",
      fontFamily: "'Georgia', serif",
      maxWidth: 420,
      margin: "0 auto",
      padding: "0 0 80px",
    }}>
      {/* Header */}
      <div style={{ padding: "28px 20px 0", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 3, color: "#7ecb8f", textTransform: "uppercase", marginBottom: 4 }}>🌱 Registro vegano</div>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.5 }}>Proteína diaria</div>
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          {["today","week"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              padding: "5px 12px", borderRadius: 20, border: "none", cursor: "pointer",
              background: view === v ? "#f0ede8" : "#1e1e25",
              color: view === v ? "#0f0f13" : "#888",
              fontSize: 12, fontFamily: "inherit", letterSpacing: 0.5,
              transition: "all 0.2s"
            }}>
              {v === "today" ? "Hoy" : "Semana"}
            </button>
          ))}
        </div>
      </div>

      {view === "today" ? (
        <>
          {/* Ring progress */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "28px 20px 20px" }}>
            <div style={{ position: "relative", width: 160, height: 160 }}>
              <svg width="160" height="160" viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="68" fill="none" stroke="#1e1e25" strokeWidth="14" />
                <circle
                  cx="80" cy="80" r="68" fill="none"
                  stroke={ringColor}
                  strokeWidth="14"
                  strokeDasharray={`${2 * Math.PI * 68}`}
                  strokeDashoffset={`${2 * Math.PI * 68 * (1 - pct / 100)}`}
                  strokeLinecap="round"
                  transform="rotate(-90 80 80)"
                  style={{ transition: "stroke-dashoffset 0.6s ease, stroke 0.4s" }}
                />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontSize: 36, fontWeight: 800, color: ringColor, lineHeight: 1 }}>{todayTotal}g</div>
                <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>meta: {goal}g</div>
              </div>
            </div>
            <div style={{ fontSize: 13, color: "#666", marginTop: 8 }}>
              {pct >= 100 ? "✅ Meta alcanzada" : `Faltan ${goal - todayTotal}g`}
            </div>
          </div>

          {/* Quick add */}
          <div style={{ padding: "0 16px 16px" }}>
            <div style={{ fontSize: 11, letterSpacing: 2, color: "#666", textTransform: "uppercase", marginBottom: 10 }}>Acceso rápido</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {QUICK_FOODS.map(f => (
                <button key={f.name} onClick={() => addEntry(f.name, f.protein)} style={{
                  padding: "7px 12px", borderRadius: 20, border: "1px solid #2a2a35",
                  background: "#17171f", color: "#ccc", fontSize: 12,
                  cursor: "pointer", fontFamily: "inherit", display: "flex", gap: 5, alignItems: "center",
                  transition: "all 0.15s"
                }}>
                  <span>{f.emoji}</span>
                  <span>{f.name}</span>
                  <span style={{ color: "#666" }}>{f.protein}g</span>
                </button>
              ))}
            </div>
          </div>

          {/* Manual add */}
          <div style={{ padding: "0 16px 16px" }}>
            <div style={{ fontSize: 11, letterSpacing: 2, color: "#666", textTransform: "uppercase", marginBottom: 10 }}>Agregar alimento</div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                value={foodName}
                onChange={e => setFoodName(e.target.value)}
                placeholder="Nombre"
                style={{
                  flex: 2, padding: "10px 14px", borderRadius: 10, border: "1px solid #2a2a35",
                  background: "#17171f", color: "#f0ede8", fontSize: 14, fontFamily: "inherit",
                  outline: "none"
                }}
              />
              <input
                value={protein}
                onChange={e => setProtein(e.target.value)}
                placeholder="g proteína"
                type="number"
                style={{
                  flex: 1, padding: "10px 14px", borderRadius: 10, border: "1px solid #2a2a35",
                  background: "#17171f", color: "#f0ede8", fontSize: 14, fontFamily: "inherit",
                  outline: "none"
                }}
              />
              <button
                onClick={() => addEntry(foodName, protein)}
                style={{
                  padding: "10px 16px", borderRadius: 10, border: "none",
                  background: added ? "#4ade80" : "#f0ede8",
                  color: "#0f0f13", fontWeight: 700, cursor: "pointer",
                  fontSize: 16, transition: "all 0.2s", minWidth: 44
                }}
              >
                {added ? "✓" : "+"}
              </button>
            </div>
          </div>

          {/* Copy for Notion */}
          {todayEntries.length > 0 && (
            <div style={{ padding: "12px 16px 0" }}>
              <button onClick={copyForNotion} style={{
                width: "100%", padding: "11px", borderRadius: 10,
                border: "1px solid #2a3a2e",
                background: copied ? "#1a3a22" : "#131a14",
                color: copied ? "#4ade80" : "#7ecb8f",
                fontSize: 13, cursor: "pointer", fontFamily: "inherit",
                letterSpacing: 0.5, transition: "all 0.25s",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8
              }}>
                {copied ? "✓ ¡Copiado! Pega en Notion" : "📋 Copiar resumen para Notion"}
              </button>
            </div>
          )}

          {todayEntries.length > 0 && (
            <div style={{ padding: "8px 16px 0" }}>
              <div style={{ fontSize: 11, letterSpacing: 2, color: "#666", textTransform: "uppercase", marginBottom: 10, marginTop: 12 }}>Registro de hoy</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {[...todayEntries].reverse().map(e => (
                  <div key={e.id} style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "10px 14px", borderRadius: 10, background: "#17171f",
                    border: "1px solid #2a2a35"
                  }}>
                    <div>
                      <div style={{ fontSize: 14 }}>{e.name}</div>
                      <div style={{ fontSize: 11, color: "#666" }}>{e.time}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: "#facc15" }}>{e.protein}g</div>
                      <button onClick={() => removeEntry(e.id)} style={{
                        background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 16, padding: 0
                      }}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Week view */
        <div style={{ padding: "24px 16px" }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: "#666", textTransform: "uppercase", marginBottom: 20 }}>Últimos 7 días</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {weekTotals.map(({ key, total }) => {
              const barPct = Math.min(100, Math.round((total / weekMax) * 100));
              const isToday = key === today;
              const barColor = total >= goal ? "#4ade80" : total >= goal * 0.7 ? "#facc15" : "#f87171";
              return (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, fontSize: 12, color: isToday ? "#f0ede8" : "#666", fontWeight: isToday ? 700 : 400, flexShrink: 0 }}>
                    {isToday ? "Hoy" : formatDate(key)}
                  </div>
                  <div style={{ flex: 1, height: 28, background: "#1e1e25", borderRadius: 6, overflow: "hidden", position: "relative" }}>
                    <div style={{
                      width: `${barPct}%`, height: "100%",
                      background: barColor,
                      borderRadius: 6,
                      opacity: isToday ? 1 : 0.7,
                      transition: "width 0.6s ease"
                    }} />
                    {/* goal line */}
                    <div style={{
                      position: "absolute", top: 0, bottom: 0,
                      left: `${Math.round((goal / weekMax) * 100)}%`,
                      width: 1, background: "#444"
                    }} />
                  </div>
                  <div style={{ width: 42, textAlign: "right", fontSize: 13, fontWeight: 600, color: total > 0 ? barColor : "#444", flexShrink: 0 }}>
                    {total}g
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 20, display: "flex", gap: 16, fontSize: 12, color: "#666" }}>
            <span>━ Meta: {goal}g</span>
            <span style={{ color: "#4ade80" }}>■ Alcanzada</span>
            <span style={{ color: "#facc15" }}>■ Parcial</span>
          </div>

          {/* Week average */}
          <div style={{ marginTop: 24, padding: "16px", background: "#17171f", borderRadius: 12, border: "1px solid #2a2a35" }}>
            <div style={{ fontSize: 11, letterSpacing: 2, color: "#666", textTransform: "uppercase", marginBottom: 8 }}>Promedio semanal</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: "#f0ede8" }}>
              {Math.round(weekTotals.filter(d => d.total > 0).reduce((s, d) => s + d.total, 0) / Math.max(1, weekTotals.filter(d => d.total > 0).length))}g
              <span style={{ fontSize: 14, color: "#666", fontWeight: 400, marginLeft: 6 }}>/ día activo</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
