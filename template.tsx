import { useEffect, useRef, useState } from "react";

// L'URL vient du fichier .env à la racine du projet : VITE_WS_URL=wss://...
const WS_URL = import.meta.env.VITE_WS_URL;
const PSEUDO_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

export default function App() {
  // session = { pseudo, socket } une fois la connexion acceptée par AWS
  const [session, setSession] = useState(null);

  return session ? (
    <Chat
      session={session}
      onLogout={() => {
        session.socket.close(); // déclenche $disconnect
        setSession(null);
      }}
    />
  ) : (
    <Login onLogin={setSession} />
  );
}

/* ================= Écran 1 : login = ouverture du WebSocket ================= */
function Login({ onLogin }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const pseudo = value.trim();
    if (!PSEUDO_REGEX.test(pseudo)) {
      setError("3 à 20 caractères : lettres, chiffres ou _");
      return;
    }

    setLoading(true);
    setError("");

    // Cette ligne lance immédiatement la connexion → Lambda chatConnect ($connect)
    const socket = new WebSocket(
      `${WS_URL}?username=${encodeURIComponent(pseudo)}`,
    );

    socket.onopen = () => onLogin({ pseudo, socket }); // $connect a renvoyé 200
    socket.onclose = () => {
      // Appelé si $connect a refusé (400/500) ou si le réseau a échoué
      setLoading(false);
      setError("Connexion refusée par le serveur. Réessaie.");
    };
  };

  return (
    <form onSubmit={submit} style={styles.loginBox}>
      <h2>Choisis ton pseudo</h2>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="ex. andy"
        style={styles.input}
        autoFocus
        disabled={loading}
      />
      <button style={styles.button} disabled={loading}>
        {loading ? "Connexion…" : "Entrer"}
      </button>
      {error && <p style={styles.error}>{error}</p>}
    </form>
  );
}

/* ================= Écran 2 : liste des utilisateurs + conversation ================= */
function Chat({ session, onLogout }) {
  const { pseudo, socket } = session;

  const [connected, setConnected] = useState(true);
  const [users, setUsers] = useState([]); // [{ username, online }]
  const [selected, setSelected] = useState(null); // pseudo de la personne avec qui on discute
  const [conversations, setConversations] = useState({}); // { bob: [msg, msg], carla: [...] }
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  // Petite fonction utilitaire : chaque "requête" = un JSON avec une action
  const send = (data) => {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(data));
  };

  useEffect(() => {
    // On remplace le onclose du login par celui du chat
    socket.onclose = () => setConnected(false);

    // Toutes les réponses du serveur arrivent ici ; le champ "type" dit quoi en faire
    socket.onmessage = (e) => {
      let data;
      try {
        data = JSON.parse(e.data);
      } catch {
        return;
      }

      switch (data.type) {
        case "users": // réponse à listUsers
          setUsers(data.users);
          break;

        case "history": // réponse à getHistory
          setConversations((prev) => ({ ...prev, [data.with]: data.messages }));
          break;

        case "message": {
          // nouveau message (reçu, ou le nôtre renvoyé par le serveur)
          const other = data.from === pseudo ? data.to : data.from;
          setConversations((prev) => ({
            ...prev,
            [other]: [...(prev[other] || []), data],
          }));
          break;
        }

        case "error":
          setError(data.error);
          break;

        default:
          // ex. {"message": "Forbidden"} si une route n'existe pas
          if (data.message) setError(`Serveur : ${data.message}`);
      }
    };

    // Première "requête" dès l'arrivée dans le chat
    send({ action: "listUsers" });

    // Rafraîchit la liste (statut en ligne) toutes les 15 secondes
    const timer = setInterval(() => send({ action: "listUsers" }), 15000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);

  // Défilement automatique vers le dernier message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, selected]);

  const openConversation = (username) => {
    setSelected(username);
    setError("");
    send({ action: "getHistory", with: username }); // charge l'historique
  };

  const sendMessage = (e) => {
    e.preventDefault();
    const message = text.trim();
    if (!message || !selected) return;
    send({ action: "sendMessage", to: selected, message });
    setText("");
  };

  const messages = conversations[selected] || [];

  return (
    <div style={styles.layout}>
      {/* --------- Colonne de gauche : utilisateurs --------- */}
      <aside style={styles.sidebar}>
        <div style={styles.me}>
          <b>{pseudo}</b> {connected ? "🟢" : "🔴"}
          <button onClick={onLogout} style={styles.link}>
            Déconnexion
          </button>
        </div>
        <button
          onClick={() => send({ action: "listUsers" })}
          style={styles.link}
        >
          ↻ Rafraîchir
        </button>
        {users.length === 0 && (
          <p style={styles.muted}>Aucun autre utilisateur</p>
        )}
        {users.map((u) => (
          <div
            key={u.username}
            onClick={() => openConversation(u.username)}
            style={{
              ...styles.user,
              background: u.username === selected ? "#e6f0ff" : "transparent",
            }}
          >
            {u.online ? "🟢" : "⚪"} {u.username}
          </div>
        ))}
      </aside>

      {/* --------- Zone de droite : conversation --------- */}
      <main style={styles.main}>
        {!selected ? (
          <p style={styles.muted}>
            Choisis quelqu'un dans la liste pour discuter.
          </p>
        ) : (
          <>
            <header style={styles.header}>
              Discussion avec <b>{selected}</b>
            </header>

            <div style={styles.messages}>
              {messages.map((m, i) => (
                <div
                  key={m.timestamp + i}
                  style={m.from === pseudo ? styles.mine : styles.theirs}
                >
                  <div>{m.message}</div>
                  <small style={styles.muted}>
                    {new Date(m.timestamp).toLocaleTimeString()}
                  </small>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {error && <p style={styles.error}>{error}</p>}

            <form onSubmit={sendMessage} style={styles.form}>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={
                  connected ? `Message à ${selected}…` : "Déconnecté"
                }
                disabled={!connected}
                style={{ ...styles.input, flex: 1 }}
              />
              <button disabled={!connected} style={styles.button}>
                Envoyer
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}

const styles = {
  loginBox: {
    maxWidth: 320,
    margin: "80px auto",
    display: "flex",
    flexDirection: "column",
    gap: 12,
    fontFamily: "sans-serif",
  },
  layout: { display: "flex", height: "100vh", fontFamily: "sans-serif" },
  sidebar: {
    width: 240,
    borderRight: "1px solid #ddd",
    padding: 12,
    display: "flex",
    flexDirection: "column",
    gap: 6,
    overflowY: "auto",
  },
  me: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 8,
    borderBottom: "1px solid #eee",
  },
  user: { padding: 8, borderRadius: 6, cursor: "pointer" },
  main: { flex: 1, display: "flex", flexDirection: "column", padding: 12 },
  header: { paddingBottom: 8, borderBottom: "1px solid #eee" },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "8px 0",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  mine: {
    alignSelf: "flex-end",
    background: "#dcf3ff",
    padding: 8,
    borderRadius: 8,
    maxWidth: "70%",
  },
  theirs: {
    alignSelf: "flex-start",
    background: "#f1f1f1",
    padding: 8,
    borderRadius: 8,
    maxWidth: "70%",
  },
  form: { display: "flex", gap: 8, paddingTop: 8, borderTop: "1px solid #eee" },
  input: { padding: 8, fontSize: 16 },
  button: { padding: "8px 16px", fontSize: 16, cursor: "pointer" },
  link: {
    background: "none",
    border: "none",
    color: "#0366d6",
    cursor: "pointer",
    textAlign: "left",
    padding: 0,
  },
  muted: { color: "#888" },
  error: { color: "crimson", margin: "4px 0" },
};
