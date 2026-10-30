import React, {
  useState,
  useEffect,
  useMemo,
  createContext,
  useContext,
} from "react";
import {
  Users, Trophy, DollarSign, Plus, Trash2, Star, CheckCircle2, XCircle,
  Shuffle, ArrowLeft, Calendar, ChevronRight, Settings, Pencil, X, Crown,
  Play, CheckSquare, Square, Award, Filter, Circle, AlertTriangle, Loader2,
  Share2, Copy, LogIn, RotateCcw, Repeat, Zap, History as HistoryIcon, Lock,
  Printer, BookOpen, Camera, Search, Eye, EyeOff, MessageCircle, Send, Volleyball
} from "lucide-react";

import { initializeApp } from "firebase/app";
import {
  getAuth, signInWithCustomToken, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, onAuthStateChanged, signOut, sendPasswordResetEmail
} from "firebase/auth";
import {
  getFirestore, collection, onSnapshot, doc, setDoc, deleteDoc
} from "firebase/firestore";

// --- ESCUDO CONTRA TELAS BRANCAS (ERROR BOUNDARY) ---
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Erro capturado pelo ErrorBoundary:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-red-50 p-6 flex flex-col items-center justify-center font-sans">
          <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-lg w-full text-center border-2 border-red-200">
            <AlertTriangle size={48} className="text-red-500 mx-auto mb-4" />
            <h1 className="text-xl font-black text-red-600 uppercase italic mb-4">
              Ocorreu um Erro
            </h1>
            <p className="text-xs text-slate-500 font-bold mb-4">
              O aplicativo encontrou um problema ao carregar os dados. 
              Tire um print da mensagem abaixo:
            </p>
            <div className="bg-slate-100 p-4 rounded-xl text-left text-[10px] text-slate-700 font-mono break-words mb-6 border border-slate-200 overflow-auto max-h-40">
              {this.state.error?.toString()}
            </div>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-4 rounded-2xl font-black uppercase text-xs w-full shadow-lg active:scale-95 transition-all"
            >
              Recarregar Página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const getSafeTheme = (sport) => {
  const isF = String(sport || "futebol").trim().toLowerCase() !== "volei";
  return {
    bgMain: isF ? "bg-emerald-700" : "bg-indigo-700",
    bgSec: isF ? "bg-emerald-600" : "bg-indigo-600",
    bgLight: isF ? "bg-emerald-50" : "bg-indigo-50",
    borderLight: isF ? "border-emerald-100" : "border-indigo-100",
    borderMain: isF ? "border-emerald-500" : "border-indigo-500",
    textMain: isF ? "text-emerald-700" : "text-indigo-700",
    textSec: isF ? "text-emerald-600" : "text-indigo-600",
    textLight: isF ? "text-emerald-400" : "text-indigo-400",
    badge: isF ? "bg-emerald-500/50" : "bg-indigo-500/50",
    ring: isF ? "focus-within:border-emerald-300" : "focus-within:border-indigo-300",
  };
};

const myFirebaseConfig = {
  apiKey: "AIzaSyCusoFjGH2uYBpv3eAwYSJU8fyaoAaBuLg",
  authDomain: "peladamanager-beaa0.firebaseapp.com",
  projectId: "peladamanager-beaa0",
  storageBucket: "peladamanager-beaa0.firebasestorage.app",
  messagingSenderId: "891587153428",
  appId: "1:891587153428:web:fb68bf1a558ac1b71ea101",
};

let firebaseConfig = { ...myFirebaseConfig };
try {
  if (typeof __firebase_config !== "undefined") {
    firebaseConfig =
      typeof __firebase_config === "string"
        ? JSON.parse(__firebase_config)
        : __firebase_config;
  }
} catch (e) {
  console.warn("Aviso: Usando chaves manuais.");
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== "undefined" ? __app_id : "meu-pelada-manager";

const getAvulsoPlans = (pelada) => {
  if (!pelada) return [];
  if (pelada.avulsoPlans && pelada.avulsoPlans.length > 0)
    return pelada.avulsoPlans;

  if (pelada.hasTwoAvulsos) {
    return [
      { id: "avulso2h", name: "Avulso 2H", fee: pelada.sessionFee2h || 0 },
      { id: "avulso3h", name: "Avulso 3H", fee: pelada.sessionFee3h || 0 },
    ];
  }
  return [
    {
      id: "avulso",
      name: "Avulso",
      fee: pelada.sessionFee || pelada.sessionFee2h || 0,
    },
  ];
};

const getNextDayOfWeek = (dayOfWeek) => {
  const today = new Date();
  const currentDay = today.getDay();
  let daysUntilNext = dayOfWeek - currentDay;
  if (daysUntilNext <= 0) {
    daysUntilNext += 7;
  }
  const nextDate = new Date(today);
  nextDate.setDate(today.getDate() + daysUntilNext);
  const day = String(nextDate.getDate()).padStart(2, "0");
  const month = String(nextDate.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}`;
};

// --- ÍCONES NATIVOS CUSTOMIZADOS ---
const SoccerBall = ({ size = 24, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <path
      d="M12 7.5 l 4.3 3.1 l -1.7 5 h -5.2 l -1.7 -5 Z"
      fill="currentColor"
      fillOpacity="0.25"
    />
    <path d="M12 7.5 v -5.5" />
    <path d="M16.3 10.6 l 5.2 -1.7" />
    <path d="M14.6 15.6 l 3.2 4.5" />
    <path d="M9.4 15.6 l -3.2 4.5" />
    <path d="M7.7 10.6 l -5.2 -1.7" />
  </svg>
);

const GloveIcon = ({ size = 24, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M9 13H5V7c0-1.1.9-2 2-2s2 .9 2 2v2" />
    <path d="M9 7V4c0-1.1.9-2 2-2s2 .9 2 2v4" />
    <path d="M13 8V5c0-1.1.9-2 2-2s2 .9 2 2v6" />
    <path d="M17 10V8c0-1.1.9-2 2-2s2 .9 2 2v2" />
    <path d="M5 13v4h4" />
    <circle cx="16" cy="16" r="6" fill="white" stroke="currentColor" />
    <path d="M16 12l-2 3h4z" fill="currentColor" />
    <path d="M14 15L11 17" />
    <path d="M18 15L21 17" />
    <path d="M16 17v4" />
  </svg>
);

const LiberoIcon = ({ size = 24, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="4" cy="15" r="3" fill="currentColor" />
    <circle cx="10" cy="12" r="2.5" />
    <path d="M12.5 12l4 1" />
    <path d="M12.5 12c-1 2-2.5 3.5-5.5 3" />
    <path d="M16.5 13l3.5-3" />
    <path d="M16.5 13l4.5 1.5" />
  </svg>
);

const AppContext = createContext({});

const PlayersTab = ({ currentPelada, peladaPlayers }) => {
  const { db, appId, showConfirm, showAlert, showRatings, theme, isVolley, isAdmin } =
    useContext(AppContext);
  const [isPlayerFormOpen, setIsPlayerFormOpen] = useState(false);
  const [editingPlayerId, setEditingPlayerId] = useState(null);
  const [newPlayer, setNewPlayer] = useState({
    name: "",
    gender: "M",
    rating: 3,
    type: "mensalista",
    isSpecial: false,
    admStatus: "comum",
  });
  const [sortBy, setSortBy] = useState("type");
  const [searchTerm, setSearchTerm] = useState("");
  const [hideMonthWarning, setHideMonthWarning] = useState(false);
  const [manualDebt, setManualDebt] = useState({ desc: "", amount: "" });
  const [showManualDebt, setShowManualDebt] = useState(false);

  const isRandomMode = currentPelada?.drawMode === "random";
  const avulsoPlans = useMemo(
    () => getAvulsoPlans(currentPelada),
    [currentPelada]
  );
  const activePlayers = useMemo(
    () => peladaPlayers.filter((p) => p.isPlayingToday !== false),
    [peladaPlayers]
  );
  const isAllSelected =
    activePlayers.length === peladaPlayers.length && peladaPlayers.length > 0;

  const isBeginningOfMonth = new Date().getDate() <= 10;
  const needsMonthFlip = isBeginningOfMonth && peladaPlayers.some(p => p.type === "mensalista" && p.hasPlayedThisMonth);

  const toggleAllPlayers = async () => {
    const nextState = !isAllSelected;
    const promises = peladaPlayers.map((p) =>
      setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "players",
          p.id.toString()
        ),
        { ...p, isPlayingToday: nextState },
        { merge: true }
      )
    );
    await Promise.all(promises);
  };

  const selectOnlyMensalistas = async () => {
    const promises = peladaPlayers.map((p) =>
      setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "players",
          p.id.toString()
        ),
        { ...p, isPlayingToday: p.type === "mensalista" },
        { merge: true }
      )
    );
    await Promise.all(promises);
  };

  const togglePlayingToday = async (p) => {
    await setDoc(
      doc(db, "artifacts", appId, "public", "data", "players", p.id.toString()),
      { ...p, isPlayingToday: p.isPlayingToday === false ? true : false },
      { merge: true }
    );
  };

  const savePlayer = async () => {
    if (!newPlayer.name || !newPlayer.name.trim()) return;
    const pToSave = editingPlayerId
      ? {
          ...newPlayer,
          name: newPlayer.name.trim(),
          id: editingPlayerId,
          peladaId: currentPelada.id,
        }
      : {
          ...newPlayer,
          name: newPlayer.name.trim(),
          id: Date.now(),
          peladaId: currentPelada.id,
          paid: true,
          debt: 0,
          wins: 0,
          matches: 0,
          isPlayingToday: true,
          hasPlayedThisMonth: false,
        };

    await setDoc(
      doc(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "players",
        pToSave.id.toString()
      ),
      pToSave
    );
    setIsPlayerFormOpen(false);
    setEditingPlayerId(null);
    setShowManualDebt(false);
    setNewPlayer({
      name: "",
      gender: "M",
      rating: 3,
      type: "mensalista",
      isSpecial: false,
      admStatus: "comum",
    });
  };

  const sortedPlayers = useMemo(() => {
    const filtered = peladaPlayers.filter((p) =>
      String(p.name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

    return filtered.sort((a, b) => {
      if (sortBy === "status") {
        if (a.isPlayingToday !== b.isPlayingToday)
          return a.isPlayingToday ? -1 : 1;
        return String(a.name || "").localeCompare(String(b.name || ""));
      }
      if (sortBy === "name") {
        return String(a.name || "").localeCompare(String(b.name || ""));
      }
      if (sortBy === "rating") {
        if (b.rating !== a.rating)
          return Number(b.rating || 0) - Number(a.rating || 0);
        return String(a.name || "").localeCompare(String(b.name || ""));
      }
      if (sortBy === "gender") {
        if (a.gender !== b.gender)
          return String(a.gender || "").localeCompare(String(b.gender || ""));
        return String(a.name || "").localeCompare(String(b.name || ""));
      }
      if (sortBy === "type") {
        const isAMen = a.type === "mensalista";
        const isBMen = b.type === "mensalista";
        if (isAMen !== isBMen) return isAMen ? -1 : 1;
        return String(a.name || "").localeCompare(String(b.name || ""));
      }
      return 0;
    });
  }, [peladaPlayers, sortBy, searchTerm]);

  return (
    <div className="space-y-4 animate-in fade-in duration-500 mt-4">
      {isAdmin && needsMonthFlip && !hideMonthWarning && (
        <div className="bg-orange-500 p-4 rounded-[2rem] mb-6 shadow-lg animate-pulse border-2 border-orange-400">
          <h3 className="font-black text-white uppercase text-sm mb-2 flex items-center gap-2">
            <AlertTriangle size={18} /> Virada de Mês Detectada!
          </h3>
          <p className="text-white/90 text-xs font-bold mb-4">
            Parece que o mês virou. Lembre-se de gerar as cobranças de mensalidade para os jogadores.
          </p>
          <div className="flex gap-2">
            <button onClick={async () => {
              const currentMonthStr = new Date().toLocaleString("pt-BR", { month: "long" });
              const fee = Number(currentPelada?.monthlyFee || 0);
              const prs = peladaPlayers.map(p => {
                if (p.type === "mensalista" && p.admStatus !== "adm-isento" && fee > 0) {
                  const nDebt = (Number(p.debt) || 0) + fee;
                  const nDetails = p.debtDetails ? [...p.debtDetails] : [];
                  nDetails.push(`Mensalidade (R$ ${fee.toFixed(2)}): ${currentMonthStr}`);
                  return setDoc(doc(db, "artifacts", appId, "public", "data", "players", p.id.toString()), {
                    debt: nDebt,
                    debtDetails: nDetails,
                    paid: false,
                    hasPlayedThisMonth: true
                  }, {merge: true});
                }
                return setDoc(doc(db, "artifacts", appId, "public", "data", "players", p.id.toString()), {hasPlayedThisMonth: false}, {merge: true});
              });
              await Promise.all(prs);
              setHideMonthWarning(true);
              showAlert("Cobranças de mensalidade lançadas no Caixa para todos os mensalistas!");
            }} className="flex-1 bg-white text-orange-600 py-3 rounded-xl text-[10px] font-black uppercase shadow-sm active:scale-95 transition-all">
              Gerar Cobranças
            </button>
            <button onClick={() => setHideMonthWarning(true)} className="flex-1 bg-orange-600 text-white border border-orange-400 py-3 rounded-xl text-[10px] font-black uppercase shadow-sm active:scale-95 transition-all">
              Já fiz (Ocultar)
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-between items-end px-2 mb-2 gap-2">
        <div>
          <h2
            className={`text-lg font-black italic uppercase ${theme.textMain}`}
          >
            Inscritos
          </h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            {activePlayers.length} confirmados
          </p>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={selectOnlyMensalistas}
            className="text-[9px] font-black uppercase px-2.5 py-2 rounded-lg transition-all shadow-sm bg-amber-50 text-amber-700 border border-amber-200 active:scale-95"
          >
            Só Mensalistas
          </button>
          <button
            onClick={toggleAllPlayers}
            className={`text-[9px] font-black uppercase px-2.5 py-2 rounded-lg transition-all shadow-sm active:scale-95 ${theme.textSec} ${theme.bgLight}`}
          >
            {isAllSelected ? "Desmarcar" : "Marcar Todos"}
          </button>
          {isAdmin && (
            <button
              onClick={() => {
                setEditingPlayerId(null);
                setNewPlayer({
                  name: "",
                  gender: "M",
                  rating: 3,
                  type: "mensalista",
                  isSpecial: false,
                  admStatus: "comum",
                });
                setShowManualDebt(false);
                setIsPlayerFormOpen(true);
              }}
              className={`text-white p-2 px-3 rounded-lg font-black uppercase text-[10px] shadow-sm active:scale-95 transition-all flex items-center gap-1 ${theme.bgMain}`}
            >
              <Plus size={14} /> Novo
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-2 px-2 mb-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={14} className="text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Pesquisar atleta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 p-2.5 bg-white border border-slate-200 rounded-xl outline-none font-bold text-xs shadow-sm focus:border-indigo-400 transition-colors"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-white p-1 border border-slate-200 rounded-xl shadow-sm px-2 shrink-0">
          <Filter size={12} className="text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-[9px] font-black text-slate-600 bg-transparent outline-none cursor-pointer uppercase h-full py-1.5"
          >
            <option value="type">Mensalistas 1º</option>
            <option value="name">Alfabética Geral</option>
            <option value="status">Presença</option>
            <option value="rating">Nível Técnico</option>
            <option value="gender">Gênero</option>
          </select>
        </div>
      </div>

      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="divide-y divide-slate-100">
          {sortedPlayers.length === 0 && (
            <div className="py-12 text-center text-slate-300">
              <Users size={32} className="mx-auto mb-3 opacity-50" />
              <p className="font-black uppercase italic tracking-widest text-[10px]">
                {searchTerm ? "Nenhum resultado" : "Vazio"}
              </p>
            </div>
          )}
          {sortedPlayers.map((player) => {
            let typeDisplay =
              player.type === "mensalista" ? "Mensalista" : player.type;
            const matchedPlan = avulsoPlans.find((pl) => pl.id === player.type);
            if (matchedPlan) typeDisplay = matchedPlan.name;

            return (
              <div
                key={player.id}
                className={`p-2.5 px-3 flex items-center justify-between transition-all ${
                  player.isPlayingToday === false
                    ? "opacity-50 grayscale bg-slate-50"
                    : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => togglePlayingToday(player)}
                    className="active:scale-75 transition-transform shrink-0"
                  >
                    {player.isPlayingToday !== false ? (
                      <CheckCircle2
                        className="text-emerald-500 drop-shadow-sm"
                        size={22}
                      />
                    ) : (
                      <Circle className="text-slate-300" size={22} />
                    )}
                  </button>
                  <div
                    className={`relative w-9 h-9 shrink-0 rounded-xl flex items-center justify-center text-white font-black text-base italic ${
                      player.gender === "F" ? "bg-pink-500" : "bg-blue-500"
                    } shadow-sm`}
                  >
                    {String(player.name || "?")
                      .trim()
                      .charAt(0)
                      .toUpperCase()}
                    {player.admStatus !== "comum" && (
                      <div
                        className={`absolute -top-1.5 -left-1.5 text-white w-4 h-4 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${theme.bgSec}`}
                      >
                        <Crown size={8} />
                      </div>
                    )}
                    {player.isSpecial && (
                      <div
                        className="absolute -top-1.5 -right-1.5 bg-yellow-400 text-yellow-900 w-4 h-4 rounded-full flex items-center justify-center border-2 border-white shadow-sm"
                        title={isVolley ? "Líbero" : "Goleiro"}
                      >
                        {isVolley ? (
                          <LiberoIcon size={8} />
                        ) : (
                          <GloveIcon size={8} />
                        )}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 pr-2">
                    <h3
                      className={`font-black text-slate-800 uppercase italic text-xs truncate leading-tight ${
                        player.isPlayingToday === false
                          ? "line-through opacity-50"
                          : ""
                      }`}
                    >
                      {String(player.name || "").trim()}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span
                        className={`text-[7px] uppercase px-1 py-0.5 rounded font-black tracking-widest ${
                          player.type === "mensalista"
                            ? `${theme.bgLight} ${theme.textSec}`
                            : "bg-orange-100 text-orange-600"
                        }`}
                      >
                        {typeDisplay}
                      </span>
                      {showRatings && !isRandomMode && (
                        <div className="flex gap-0">
                          {Array.from({
                            length: Number(player.rating || 1),
                          }).map((_, i) => (
                            <Star
                              key={i}
                              size={8}
                              className="fill-yellow-400 text-yellow-400"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {isAdmin && (
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => {
                        setEditingPlayerId(player.id);
                        setNewPlayer({ ...player });
                        setShowManualDebt(false);
                        setIsPlayerFormOpen(true);
                      }}
                      className="p-2 bg-slate-100 text-slate-400 rounded-lg hover:bg-slate-200 active:scale-95 transition-transform"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() =>
                        showConfirm(`Remover ${player.name}?`, async () => {
                          await deleteDoc(
                            doc(
                              db,
                              "artifacts",
                              appId,
                              "public",
                              "data",
                              "players",
                              player.id.toString()
                            )
                          );
                        })
                      }
                      className="p-2 bg-slate-50 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg active:scale-95 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {isPlayerFormOpen && isAdmin && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-3 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 max-h-[95vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h2
                className={`text-lg font-black italic uppercase ${theme.textMain}`}
              >
                {editingPlayerId ? "Editar Atleta" : "Novo Atleta"}
              </h2>
              <button
                onClick={() => setIsPlayerFormOpen(false)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 transition-colors rounded-full"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Nome Completo"
                className={`w-full p-3 rounded-xl bg-slate-50 outline-none font-bold text-sm text-slate-800 ${theme.ring} border border-slate-100 transition-all shadow-inner`}
                value={newPlayer.name}
                onChange={(e) =>
                  setNewPlayer({ ...newPlayer, name: e.target.value })
                }
              />

              <div className="flex gap-2">
                <button
                  onClick={() => setNewPlayer({ ...newPlayer, gender: "M" })}
                  className={`flex-1 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${
                    newPlayer.gender === "M"
                      ? "bg-blue-500 text-white shadow-sm"
                      : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                  }`}
                >
                  Masculino
                </button>
                <button
                  onClick={() => setNewPlayer({ ...newPlayer, gender: "F" })}
                  className={`flex-1 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${
                    newPlayer.gender === "F"
                      ? "bg-pink-500 text-white shadow-sm"
                      : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                  }`}
                >
                  Feminino
                </button>
              </div>

              <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl shadow-inner">
                {["comum", "adm-pagante", "adm-isento"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setNewPlayer({ ...newPlayer, admStatus: s })}
                    className={`flex-1 py-2 rounded-lg font-black text-[7.5px] uppercase transition-all ${
                      newPlayer.admStatus === s
                        ? `bg-white shadow-sm ${theme.textSec}`
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl shadow-inner">
                <button
                  onClick={() =>
                    setNewPlayer({ ...newPlayer, type: "mensalista" })
                  }
                  className={`flex-1 py-2.5 rounded-lg font-black text-[8px] uppercase transition-all ${
                    newPlayer.type === "mensalista"
                      ? `bg-white shadow-sm ${theme.textSec}`
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  Mensalista
                </button>
                {avulsoPlans.map((av) => (
                  <button
                    key={av.id}
                    onClick={() => setNewPlayer({ ...newPlayer, type: av.id })}
                    className={`flex-1 py-2.5 rounded-lg font-black text-[8px] uppercase transition-all ${
                      newPlayer.type === av.id
                        ? "bg-white text-orange-600 shadow-sm"
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {av.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between bg-slate-50 border border-slate-100 p-3 rounded-xl">
                <div className="flex items-center gap-2">
                  <span
                    className={`p-1.5 rounded-lg text-white ${
                      newPlayer.isSpecial ? "bg-yellow-500" : "bg-slate-300"
                    }`}
                  >
                    {isVolley ? (
                      <LiberoIcon size={12} />
                    ) : (
                      <GloveIcon size={12} />
                    )}
                  </span>
                  <span className="text-[10px] font-black uppercase text-slate-600">
                    {isVolley ? "É Líbero?" : "É Goleiro?"}
                  </span>
                </div>
                <button
                  onClick={() =>
                    setNewPlayer({
                      ...newPlayer,
                      isSpecial: !newPlayer.isSpecial,
                    })
                  }
                  className={`w-10 h-6 rounded-full relative transition-all shadow-inner ${
                    newPlayer.isSpecial ? theme.bgSec : "bg-slate-300"
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${
                      newPlayer.isSpecial ? "left-5" : "left-1"
                    }`}
                  ></div>
                </button>
              </div>

              {!isRandomMode && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    Avaliação Técnica
                  </p>
                  <div className="flex justify-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={24}
                        className={`cursor-pointer transition-all ${
                          star <= newPlayer.rating
                            ? "fill-yellow-400 text-yellow-400 drop-shadow-sm"
                            : "text-slate-200 hover:text-yellow-200"
                        }`}
                        onClick={() =>
                          setNewPlayer({ ...newPlayer, rating: star })
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {editingPlayerId && (
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 mt-3 shadow-inner transition-all">
                  {!showManualDebt ? (
                    <button
                      onClick={(e) => { e.preventDefault(); setShowManualDebt(true); }}
                      className="w-full flex items-center justify-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest py-1 hover:text-orange-500 transition-colors"
                    >
                      <span className="bg-orange-100 p-1.5 rounded-full text-orange-500 shadow-sm">
                        <DollarSign size={14} />
                      </span>
                      Adicionar Cobrança Extra
                    </button>
                  ) : (
                    <div className="animate-in fade-in zoom-in-95 duration-200 p-1">
                      <div className="flex justify-between items-center mb-3">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                          <DollarSign size={12} className="text-orange-500"/> Nova Cobrança
                        </p>
                        <button 
                          onClick={(e) => { e.preventDefault(); setShowManualDebt(false); setManualDebt({desc: "", amount: ""}); }} 
                          className="text-slate-400 hover:text-red-500 bg-white p-1 rounded shadow-sm"
                        >
                          <X size={12} />
                        </button>
                      </div>
                      <div className="flex gap-1.5">
                        <input 
                          type="text" 
                          placeholder="Ex: Camiseta" 
                          value={manualDebt.desc} 
                          onChange={e => setManualDebt({...manualDebt, desc: e.target.value})} 
                          className="flex-[2] p-2.5 rounded-lg bg-white border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors shadow-sm" 
                        />
                        <input 
                          type="number" 
                          placeholder="R$" 
                          value={manualDebt.amount} 
                          onChange={e => setManualDebt({...manualDebt, amount: e.target.value})} 
                          className="flex-1 w-16 p-2.5 rounded-lg bg-white border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors shadow-sm" 
                        />
                        <button onClick={async (e) => {
                          e.preventDefault();
                          const amt = Number(manualDebt.amount);
                          if (!amt || !manualDebt.desc.trim()) return;
                          const pUpd = peladaPlayers.find(p => p.id === editingPlayerId);
                          if (!pUpd) return;
                          
                          const nDebt = (Number(pUpd.debt) || 0) + amt;
                          const nDebtDetails = pUpd.debtDetails ? [...pUpd.debtDetails] : [];
                          nDebtDetails.push(`${manualDebt.desc} (R$ ${amt.toFixed(2)}): ${new Date().toLocaleDateString("pt-BR")}`);
                          const newLog = { id: Date.now(), playerName: String(pUpd.name), amount: amt, mode: "add", date: new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }), details: `Nova Cobrança: ${manualDebt.desc}` };
                          
                          await Promise.all([
                            setDoc(doc(db, "artifacts", appId, "public", "data", "players", pUpd.id.toString()), { ...pUpd, debt: nDebt, debtDetails: nDebtDetails, paid: nDebt === 0 }, { merge: true }),
                            setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { paymentLog: [newLog, ...(currentPelada.paymentLog || [])] }, { merge: true })
                          ]);
                          
                          showAlert(`Cobrança de R$ ${amt.toFixed(2)} lançada para ${pUpd.name}!`);
                          setManualDebt({ desc: "", amount: "" });
                          setShowManualDebt(false);
                        }} className="px-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-sm font-black text-sm">
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>
            <button
              onClick={savePlayer}
              className={`w-full mt-5 text-white py-3.5 rounded-xl font-black uppercase text-xs italic shadow-md active:scale-95 transition-all flex justify-center items-center gap-2 ${theme.bgMain}`}
            >
              <CheckCircle2 size={16} /> Salvar Atleta
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const TeamsTab = ({ currentPelada, peladaPlayers, setActiveTab }) => {
  const {
    db,
    appId,
    showAlert,
    showConfirm,
    theme,
    isVolley,
    isAdmin,
  } = useContext(AppContext);

  const [playersPerTeam, setPlayersPerTeam] = useState(6);
  const [generatedTeams, setGeneratedTeams] = useState([]);
  const [sessionPlayerStats, setSessionPlayerStats] = useState({});

  const [isMatchActive, setIsMatchActive] = useState(false);
  const [presenceConfirmMode, setPresenceConfirmMode] = useState(false);
  const [confirmedPlayers, setConfirmedPlayers] = useState([]);

  const [selectedForSwap, setSelectedForSwap] = useState(null);
  const [swapHistory, setSwapHistory] = useState([]);
  const [statsHistory, setStatsHistory] = useState([]);
  const [currentMatch, setCurrentMatch] = useState({ t1: "", t2: "" });
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);
  const [ruleP1, setRuleP1] = useState("");
  const [ruleP2, setRuleP2] = useState("");

  const incompatibilities = useMemo(
    () => currentPelada.incompatibilities || [],
    [currentPelada]
  );
  const isRandomMode = currentPelada.drawMode === "random";
  const avulsoPlans = useMemo(
    () => getAvulsoPlans(currentPelada),
    [currentPelada]
  );
  const activePlayers = useMemo(
    () => peladaPlayers.filter((p) => p.isPlayingToday !== false),
    [peladaPlayers]
  );

  const sortedPlayersForConfirm = useMemo(() => {
    return [...peladaPlayers].sort((a, b) => {
      const isAMen = a.type === "mensalista";
      const isBMen = b.type === "mensalista";
      if (isAMen && !isBMen) return -1;
      if (!isAMen && isBMen) return 1;
      return String(a.name || "").localeCompare(String(b.name || ""));
    });
  }, [peladaPlayers]);

  useEffect(() => {
    if (currentPelada?.activeMatch) {
      const am = currentPelada.activeMatch;
      try {
        setGeneratedTeams(JSON.parse(am.generatedTeams || "[]"));
      } catch (e) {
        setGeneratedTeams([]);
      }
      setSessionPlayerStats(am.sessionPlayerStats || {});
      setCurrentMatch(am.currentMatch || { t1: "", t2: "" });
      setIsMatchActive(true);
    } else if (currentPelada?.draftMatch) {
      const dm = currentPelada.draftMatch;
      try {
        setGeneratedTeams(JSON.parse(dm.generatedTeams || "[]"));
      } catch (e) {
        setGeneratedTeams([]);
      }
      setIsMatchActive(false);
    } else {
      setIsMatchActive(false);
      setGeneratedTeams([]);
      setSwapHistory([]);
      setStatsHistory([]);
      setCurrentMatch({ t1: "", t2: "" });
      setSessionPlayerStats({});
    }
  }, [currentPelada?.activeMatch, currentPelada?.draftMatch]);

  const syncMatchToCloud = async (teams, cMatch, pStats) => {
    try {
      await setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "peladas",
          currentPelada.id.toString()
        ),
        {
          ...currentPelada,
          draftMatch: null,
          activeMatch: {
            generatedTeams: JSON.stringify(teams || generatedTeams),
            currentMatch: cMatch || currentMatch,
            sessionPlayerStats: pStats || sessionPlayerStats,
            lastUpdate: Date.now(),
          },
        }
      );
    } catch (err) {
      console.error(err);
    }
  };

  const syncDraftToCloud = async (teams) => {
    try {
      await setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "peladas",
          currentPelada.id.toString()
        ),
        {
          draftMatch: {
            generatedTeams: JSON.stringify(teams),
            lastUpdate: Date.now(),
          },
        },
        { merge: true }
      );
    } catch (err) {
      console.error(err);
    }
  };

  const addRule = async () => {
    if (!ruleP1 || !ruleP2 || ruleP1 === ruleP2) {
      showAlert("Selecione dois jogadores diferentes.");
      return;
    }
    try {
      const newRule = { p1: ruleP1, p2: ruleP2 };
      await setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "peladas",
          currentPelada.id.toString()
        ),
        {
          incompatibilities: [
            ...(currentPelada.incompatibilities || []),
            newRule,
          ],
        },
        { merge: true }
      );
      setRuleP1("");
      setRuleP2("");
    } catch (err) {
      console.error(err);
      showAlert("Erro ao guardar a regra.");
    }
  };

  const removeRule = async (indexToRemove) => {
    const updatedRules = incompatibilities.filter(
      (_, idx) => idx !== indexToRemove
    );
    await setDoc(
      doc(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "peladas",
        currentPelada.id.toString()
      ),
      { incompatibilities: updatedRules },
      { merge: true }
    );
  };

  const generateTeams = () => {
    if (activePlayers.length < 2) {
      showAlert(`Mínimo de 2 atletas.`);
      return;
    }

    const targetSizes = [];
    let remaining = activePlayers.length;
    while (remaining > 0) {
      if (remaining >= playersPerTeam) {
        targetSizes.push(playersPerTeam);
        remaining -= playersPerTeam;
      } else {
        targetSizes.push(remaining);
        remaining = 0;
      }
    }
    const numTeams = targetSizes.length;

    let bestTeams = [],
      minPenalty = Infinity;

    for (let i = 0; i < (isRandomMode ? 100 : 15000); i++) {
      let pool = [...activePlayers].sort(() => Math.random() - 0.5);

      let draftPool;
      if (isRandomMode) {
        draftPool = pool;
      } else {
        let women = pool.filter((p) => p.gender === "F");
        let specials = pool.filter((p) => p.gender !== "F" && p.isSpecial);
        let men = pool.filter((p) => p.gender !== "F" && !p.isSpecial);
        draftPool = [...women, ...specials, ...men];
      }

      let currentTeams = Array.from({ length: numTeams }, () => []);

      let teamIndex = 0;
      draftPool.forEach((p) => {
        let startIdx = teamIndex;
        while (currentTeams[teamIndex].length >= targetSizes[teamIndex]) {
          teamIndex = (teamIndex + 1) % numTeams;
          if (teamIndex === startIdx) break;
        }
        if (currentTeams[teamIndex].length < targetSizes[teamIndex]) {
          currentTeams[teamIndex].push(p);
        }
        teamIndex = (teamIndex + 1) % numTeams;
      });

      let totalSkills = [],
        starCounts = [],
        womenCounts = [],
        specCounts = [];
      let incompPenalty = 0;

      currentTeams.forEach((team) => {
        let skill = 0,
          stars = 0,
          w = 0,
          s = 0;
        let teamIds = team.map((p) => p.id);

        team.forEach((p) => {
          skill += Number(p.rating || 3);
          if (p.rating >= 5) stars++;
          if (p.gender === "F") w++;
          if (p.isSpecial) s++;
        });

        incompatibilities.forEach((pair) => {
          if (
            teamIds.includes(Number(pair.p1 || pair[0])) &&
            teamIds.includes(Number(pair.p2 || pair[1]))
          ) {
            incompPenalty += 50000000;
          }
        });

        if (team.length === playersPerTeam) {
          let normalizedSkill =
            team.length > 0 ? (skill / team.length) * playersPerTeam : 0;
          totalSkills.push(normalizedSkill);
          starCounts.push(stars);
          womenCounts.push(w);
          specCounts.push(s);
        }
      });

      const skillDiff =
        totalSkills.length > 0
          ? Math.max(...totalSkills) - Math.min(...totalSkills)
          : 0;
      const starsDiff =
        starCounts.length > 0
          ? Math.max(...starCounts) - Math.min(...starCounts)
          : 0;
      const womenDiff =
        womenCounts.length > 0
          ? Math.max(...womenCounts) - Math.min(...womenCounts)
          : 0;
      const specDiff =
        specCounts.length > 0
          ? Math.max(...specCounts) - Math.min(...specCounts)
          : 0;

      const penalty = isRandomMode
        ? incompPenalty
        : starsDiff * 1000000 +
          womenDiff * 500000 +
          specDiff * 100000 +
          skillDiff * 500 +
          incompPenalty;

      if (penalty < minPenalty) {
        minPenalty = penalty;
        bestTeams = currentTeams;
      }
      if (penalty === 0) break;
    }

    const paddedTeams = bestTeams.map((team) => {
      let arr = [...team];
      while (arr.length < playersPerTeam) {
        arr.push({
          id: `vaga_${Math.random().toString(36).substring(2, 9)}`,
          name: "Vaga Livre",
          isGhost: true,
        });
      }
      return arr;
    });

    setGeneratedTeams(paddedTeams);
    setSessionPlayerStats({});
    setSelectedForSwap(null);
    setSwapHistory([]);
    setStatsHistory([]);
    setCurrentMatch({ t1: "", t2: "" });
    syncDraftToCloud(paddedTeams);
  };

  const handleSwapPlayer = (tIdx, pIdx) => {
    if (!selectedForSwap) {
      setSelectedForSwap({ tIdx, pIdx });
    } else {
      if (selectedForSwap.tIdx === tIdx && selectedForSwap.pIdx === pIdx) {
        setSelectedForSwap(null);
        return;
      }
      setSwapHistory([
        ...swapHistory,
        JSON.parse(JSON.stringify(generatedTeams)),
      ]);

      const newTeams = [...generatedTeams];
      const pA = newTeams[selectedForSwap.tIdx][selectedForSwap.pIdx];
      const pB = newTeams[tIdx][pIdx];
      newTeams[selectedForSwap.tIdx][selectedForSwap.pIdx] = pB;
      newTeams[tIdx][pIdx] = pA;

      setGeneratedTeams(newTeams);
      setSelectedForSwap(null);

      if (isMatchActive) {
        syncMatchToCloud(newTeams, null, null);
      } else {
        syncDraftToCloud(newTeams);
      }
    }
  };

  const undoLastSwap = () => {
    if (swapHistory.length === 0) return;
    const previousState = swapHistory[swapHistory.length - 1];
    setGeneratedTeams(previousState);
    setSwapHistory(swapHistory.slice(0, -1));
    setSelectedForSwap(null);

    if (isMatchActive) {
      syncMatchToCloud(previousState, null, null);
    } else {
      syncDraftToCloud(previousState);
    }
  };

  const handleMatchResult = (winnerIdx, isDraw) => {
    setStatsHistory((prev) => [
      ...prev,
      JSON.parse(JSON.stringify(sessionPlayerStats)),
    ]);

    const newPlayerStats = JSON.parse(JSON.stringify(sessionPlayerStats));

    const updatePStats = (tIdx, isWin) => {
      generatedTeams[tIdx].forEach((p) => {
        if (p.isGhost) return;
        if (!newPlayerStats[p.id])
          newPlayerStats[p.id] = { name: p.name, matches: 0, wins: 0 };
        newPlayerStats[p.id].matches += 1;
        if (isWin) newPlayerStats[p.id].wins += 1;
      });
    };

    if (currentMatch.t1 !== "")
      updatePStats(currentMatch.t1, winnerIdx === currentMatch.t1);
    if (currentMatch.t2 !== "")
      updatePStats(currentMatch.t2, winnerIdx === currentMatch.t2);

    setSessionPlayerStats(newPlayerStats);
    syncMatchToCloud(null, { t1: "", t2: "" }, newPlayerStats);
    setCurrentMatch({ t1: "", t2: "" });
  };

  const undoLastMatchResult = () => {
    if (statsHistory.length === 0) return;
    const previousStats = statsHistory[statsHistory.length - 1];
    setSessionPlayerStats(previousStats);
    setStatsHistory((prev) => prev.slice(0, -1));
    syncMatchToCloud(null, currentMatch, previousStats);
    showAlert("Último placar desfeito!");
  };

  const finishMatch = async () => {
    const todayStr = new Date().toLocaleDateString("pt-BR");
    const currentMonthStr = new Date().toLocaleString("pt-BR", {
      month: "long",
    });

    const playerStatsForHistory = {};
    peladaPlayers.forEach((p) => {
      if (confirmedPlayers.includes(p.id)) {
        playerStatsForHistory[p.id] = {
          name: p.name,
          wins: sessionPlayerStats[p.id]?.wins || 0,
          matches: sessionPlayerStats[p.id]?.matches || 0,
        };
      }
    });

    const sessionResult = {
      id: Date.now(),
      date: todayStr,
      mode: currentPelada.drawMode || "balanced",
      playerStats: playerStatsForHistory,
      confirmedIds: confirmedPlayers,
    };

    const promises = [
      setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "peladas",
          currentPelada.id.toString()
        ),
        {
          ...currentPelada,
          history: [sessionResult, ...(currentPelada.history || [])],
          activeMatch: null,
          draftMatch: null,
        }
      ),
    ];

    peladaPlayers.forEach((p) => {
      if (confirmedPlayers.includes(p.id)) {
        let pSession = sessionPlayerStats[p.id] || { wins: 0, matches: 0 };
        let nWins = Number(p.wins || 0) + pSession.wins;
        let sMatches = Number(p.matches || 0) + pSession.matches;

        let nDebt = Number(p.debt || 0);
        let nDebtDetails = p.debtDetails ? [...p.debtDetails] : [];

        if (p.admStatus !== "adm-isento") {
          let val = 0;
          if (p.type === "mensalista" && !p.hasPlayedThisMonth) {
            val = Number(currentPelada?.monthlyFee || 0);
            if (val > 0)
              nDebtDetails.push(
                `Mensalidade (R$ ${val.toFixed(2)}): ${currentMonthStr}`
              );
          } else if (p.type !== "mensalista") {
            const plan = avulsoPlans.find((pl) => pl.id === p.type);
            if (plan) {
              val = Number(plan.fee || 0);
              if (val > 0)
                nDebtDetails.push(
                  `${plan.name} (R$ ${val.toFixed(2)}): ${todayStr}`
                );
            }
          }
          nDebt += val;
        }
        promises.push(
          setDoc(
            doc(
              db,
              "artifacts",
              appId,
              "public",
              "data",
              "players",
              p.id.toString()
            ),
            {
              ...p,
              wins: nWins,
              matches: sMatches,
              debt: nDebt,
              debtDetails: nDebtDetails,
              paid: nDebt === 0,
              hasPlayedThisMonth: true,
            }
          )
        );
      }
    });

    await Promise.all(promises);
    setPresenceConfirmMode(false);
    setGeneratedTeams([]);
    setSessionPlayerStats({});
    setStatsHistory([]);
    setCurrentMatch({ t1: "", t2: "" });
    setIsMatchActive(false);
    setActiveTab("historico");
    showAlert("Pelada encerrada! Dados salvos e cobranças geradas no Caixa.");
  };

  const handleShareImage = async () => {
    try {
      setIsGeneratingImage(true);
      if (!window.html2canvas) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src =
            "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
          script.onload = resolve;
          script.onerror = reject;
          document.body.appendChild(script);
        });
      }
      await new Promise((r) => setTimeout(r, 300));

      const element = document.getElementById("teams-export-area");
      const canvas = await window.html2canvas(element, {
        backgroundColor: "#f8fafc",
        scale: 2,
        useCORS: true,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight,
      });

      canvas.toBlob(async (blob) => {
        if (!blob) {
          showAlert("Erro ao gerar imagem.");
          setIsGeneratingImage(false);
          return;
        }
        try {
          const file = new File([blob], "times_sorteados.png", {
            type: "image/png",
          });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: "Times Formados",
              text: `⚽ Times no Pelada Manager: ${currentPelada.name}`,
              files: [file],
            });
          } else {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `Times_${currentPelada.name.replace(/\s+/g, "_")}.png`;
            a.click();
            URL.revokeObjectURL(url);
            showAlert(
              "O seu navegador não suporta compartilhamento direto. Imagem baixada!"
            );
          }
        } catch (error) {
          console.log("Compartilhamento cancelado ou falhou", error);
        }
        setIsGeneratingImage(false);
      }, "image/png");
    } catch (error) {
      console.error(error);
      showAlert("Ocorreu um erro ao gerar a imagem.");
      setIsGeneratingImage(false);
    }
  };

  return (
    <div className="space-y-4 mt-2 animate-in fade-in duration-500">
      {generatedTeams.length === 0 && (
        <section className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h2
                className={`text-base font-black italic uppercase leading-none ${theme.textMain}`}
              >
                Formar Times
              </h2>
              <p className="text-[9px] text-slate-400 font-bold uppercase italic mt-1">
                {activePlayers.length} inscritos hoje
              </p>
            </div>
            {isAdmin && (
              <button
                onClick={() => setIsRulesModalOpen(true)}
                className={`px-2.5 py-2 rounded-lg text-[8px] font-black uppercase flex items-center gap-1 transition-all shadow-sm ${
                  incompatibilities.length > 0
                    ? theme.bgMain + " text-white"
                    : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                }`}
              >
                <BookOpen size={12} /> Regras (
                {incompatibilities.length})
              </button>
            )}
          </div>

          <div
            className={`p-3 rounded-xl flex flex-col md:flex-row items-center justify-between gap-3 mb-3 border shadow-inner ${theme.bgLight} ${theme.borderLight}`}
          >
            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-[8px] font-black uppercase opacity-60">
                Jogadores p/ Time:
              </span>
              <button
                onClick={() =>
                  setPlayersPerTeam(Math.max(2, playersPerTeam - 1))
                }
                className={`w-7 h-7 flex items-center justify-center rounded-lg bg-white font-black shadow-sm ${theme.textSec}`}
              >
                -
              </button>
              <span
                className={`text-lg font-black w-6 text-center ${theme.textMain}`}
              >
                {playersPerTeam}
              </span>
              <button
                onClick={() =>
                  setPlayersPerTeam(Math.min(12, playersPerTeam + 1))
                }
                className={`w-7 h-7 flex items-center justify-center rounded-lg bg-white font-black shadow-sm ${theme.textSec}`}
              >
                +
              </button>
            </div>
            <div className="flex flex-col w-full md:w-auto text-center md:text-right">
              {isRandomMode && (
                <span className="text-[7.5px] font-black text-slate-400 uppercase tracking-widest mb-1 italic">
                  Ignora Notas Técnicas
                </span>
              )}
              <button
                onClick={generateTeams}
                className={`w-full text-white px-5 py-3 rounded-xl font-black uppercase text-[10px] md:text-xs italic shadow-md active:scale-95 transition-all flex justify-center items-center gap-1.5 ${theme.bgMain}`}
              >
                <Shuffle size={14} />{" "}
                {isRandomMode
                  ? "Sortear Aleatório"
                  : "Sortear Equilibrado"}
              </button>
            </div>
          </div>
        </section>
      )}

      {generatedTeams.length > 0 && (
        <section className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 animate-in fade-in duration-500">
          <div className="flex justify-between items-center mb-2 px-1">
            <h2
              className={`text-base font-black italic uppercase ${theme.textMain}`}
            >
              Equipes Abertas
            </h2>
            {swapHistory.length > 0 && (
              <button
                onClick={undoLastSwap}
                className="text-[8.5px] font-black text-slate-600 uppercase flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg active:scale-95 transition-colors"
              >
                <RotateCcw size={10} /> Desfazer
              </button>
            )}
          </div>

          <div className="bg-indigo-50 border border-indigo-100 p-2.5 rounded-xl mb-3 flex flex-col md:flex-row items-center gap-2 shadow-inner">
            <Repeat size={14} className="text-indigo-500 shrink-0" />
            <p className="text-[8.5px] md:text-[9px] font-black text-indigo-800 uppercase tracking-tight text-center md:text-left">
              Toque num jogador e noutro para os trocar de time instantaneamente!
            </p>
          </div>

          <div
            id="teams-export-area"
            className="bg-slate-50 rounded-xl border border-slate-100 mb-4 p-2"
          >
            <div className="text-center mb-3">
              <h3 className="text-base font-black italic uppercase text-slate-800 tracking-tighter leading-none">
                🏆 {currentPelada.name}
              </h3>
              <p className="text-[7.5px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                {new Date().toLocaleDateString("pt-BR")} • {activePlayers.length} Inscritos
              </p>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-left">
              {generatedTeams.map((team, tIdx) => (
                <div
                  key={tIdx}
                  className={`bg-white border rounded-lg overflow-hidden shadow-sm transition-all ${theme.borderLight}`}
                >
                  <div
                    className={`p-1 flex justify-between items-center text-white font-black italic text-[8.5px] ${theme.bgMain}`}
                  >
                    <span>T{tIdx + 1}</span>
                    <span className="bg-white/20 px-1 py-0.5 rounded text-[6.5px] shadow-inner">
                      {team.filter((p) => !p.isGhost).length}
                    </span>
                  </div>
                  <div className="p-0.5 space-y-0.5 min-h-[25px]">
                    {team.map((p, pIdx) => {
                      const isSel =
                        selectedForSwap?.tIdx === tIdx &&
                        selectedForSwap?.pIdx === pIdx;

                      if (p.isGhost) {
                        return (
                          <button
                            key={p.id}
                            onClick={() => handleSwapPlayer(tIdx, pIdx)}
                            className={`w-full flex items-center justify-start p-1 rounded transition-all border-b ${
                              isSel
                                ? "bg-indigo-50 border-indigo-400 scale-[1.02] shadow-sm"
                                : "bg-slate-50 border-slate-100 hover:border-slate-300"
                            }`}
                          >
                            <span className="text-[7.5px] font-black text-slate-400 uppercase">
                              + Vaga
                            </span>
                          </button>
                        );
                      }

                      const pStats = sessionPlayerStats[p.id];

                      return (
                        <button
                          key={p.id}
                          onClick={() => handleSwapPlayer(tIdx, pIdx)}
                          className={`w-full flex items-center justify-between p-1 rounded transition-all border-b ${
                            isSel
                              ? "bg-indigo-50 border-indigo-400 scale-[1.02] shadow-sm"
                              : "bg-white border-slate-50 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center gap-1 min-w-0 pr-1 overflow-hidden">
                            <div
                              className={`w-1 h-1 shrink-0 rounded-full ${
                                p.gender === "F" ? "bg-pink-400" : "bg-blue-400"
                              }`}
                            />
                            <span className="text-[8px] font-black text-slate-700 uppercase italic truncate text-left leading-tight">
                              {
                                String(p.name || "")
                                  .trim()
                                  .split(/\s+/)[0]
                              }
                            </span>
                            {p.isSpecial && (
                              <span className="shrink-0 text-slate-500">
                                {isVolley ? <LiberoIcon size={7} /> : <GloveIcon size={7} />}
                              </span>
                            )}
                          </div>

                          {isMatchActive && (
                            <div className="flex items-center gap-0.5 shrink-0">
                              <span
                                className={`text-[6px] font-black px-1 rounded ${
                                  pStats && pStats.wins > 0
                                    ? "bg-emerald-50 text-emerald-600"
                                    : "bg-slate-100 text-slate-400"
                                }`}
                              >
                                {pStats?.wins || 0}V
                              </span>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedForSwap && (
            <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-indigo-600 text-white pl-4 pr-1.5 py-2 rounded-full shadow-lg z-50 font-black text-[9px] uppercase flex items-center gap-2 animate-in slide-in-from-bottom-5 border border-indigo-400">
              <span className="flex items-center gap-1.5">
                <Repeat size={12} className="animate-pulse" />
                Trocando {String(generatedTeams[selectedForSwap.tIdx][selectedForSwap.pIdx]?.name || "").split(' ')[0]}...
              </span>
              <button onClick={() => setSelectedForSwap(null)} className="bg-white/20 p-1.5 rounded-full hover:bg-white/30 transition-colors active:scale-90">
                <X size={12}/>
              </button>
            </div>
          )}

          {!isMatchActive ? (
            <div className="space-y-3 animate-in slide-in-from-bottom-2">
              <div className="flex gap-2">
                <button
                  onClick={handleShareImage}
                  disabled={isGeneratingImage}
                  className="flex-1 bg-blue-500 text-white py-3.5 rounded-xl font-black uppercase italic shadow-md flex items-center justify-center gap-1.5 text-xs active:scale-95 transition-all disabled:opacity-70"
                >
                  {isGeneratingImage ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Camera size={16} />
                  )}{" "}
                  Imagem
                </button>
                <button
                  onClick={() => {
                    syncMatchToCloud(
                      generatedTeams,
                      currentMatch,
                      sessionPlayerStats
                    );
                    setIsMatchActive(true);
                  }}
                  className="flex-[2] bg-emerald-600 text-white py-3.5 rounded-xl font-black uppercase italic shadow-md flex items-center justify-center gap-1.5 text-xs active:scale-95 transition-all"
                >
                  <Play size={16} /> Iniciar Jogos
                </button>
              </div>
              <button
                onClick={async () => {
                  setGeneratedTeams([]);
                  await setDoc(
                    doc(
                      db,
                      "artifacts",
                      appId,
                      "public",
                      "data",
                      "peladas",
                      currentPelada.id.toString()
                    ),
                    { draftMatch: null },
                    { merge: true }
                  );
                }}
                className="w-full text-[9px] py-1.5 font-black text-slate-400 uppercase italic hover:text-red-500 transition-colors tracking-widest"
              >
                Apagar Sorteio Atual
              </button>
            </div>
          ) : (
            <div className="mt-5 pt-5 border-t-2 border-dashed border-slate-200 animate-in slide-in-from-bottom-4">
              <div className="flex justify-between items-center mb-4">
                <h3
                  className={`font-black text-xs uppercase flex items-center gap-1.5 ${theme.textMain}`}
                >
                  <Zap size={16} /> Lançamento Rápido da Partida
                </h3>
                {statsHistory.length > 0 && (
                  <button
                    onClick={undoLastMatchResult}
                    className="text-[8.5px] font-black text-orange-600 uppercase flex items-center gap-1 bg-orange-50 border border-orange-200 hover:bg-orange-100 px-2.5 py-1.5 rounded-lg active:scale-95 transition-all shadow-sm"
                  >
                    <RotateCcw size={10} /> Desfazer Placar ({statsHistory.length})
                  </button>
                )}
              </div>

              <div className="flex flex-col items-center gap-4 mb-5">
                <div className="flex w-full items-center justify-between gap-3">
                  <div className="flex-1 flex flex-col gap-1.5">
                    {generatedTeams.map((teamData, i) => (
                      <button
                        key={`t1-${i}`}
                        onClick={() => {
                          const v = i;
                          setCurrentMatch((p) => ({ ...p, t1: v }));
                          syncMatchToCloud(
                            null,
                            { ...currentMatch, t1: v },
                            null
                          );
                        }}
                        className={`w-full p-1.5 rounded-lg flex flex-col items-center justify-center transition-all min-h-[45px] ${
                          currentMatch.t1 === i
                            ? theme.bgMain + " text-white shadow-sm scale-[1.02]"
                            : "bg-white border border-slate-100 text-slate-500 hover:border-slate-300"
                        }`}
                      >
                        <span className="font-black text-[10px]">Time {i + 1}</span>
                        <span className={`text-[6px] font-bold opacity-80 mt-0.5 leading-tight text-center px-1 truncate w-full ${currentMatch.t1 === i ? "text-white" : "text-slate-400"}`}>
                           {teamData.filter(p => !p.isGhost).slice(0, 3).map(p => String(p.name || "").split(' ')[0]).join(', ')}
                           {teamData.filter(p => !p.isGhost).length > 3 ? ', ...' : ''}
                        </span>
                      </button>
                    ))}
                  </div>
                  <span className="font-black text-slate-300 text-lg px-1 italic">
                    X
                  </span>
                  <div className="flex-1 flex flex-col gap-1.5">
                    {generatedTeams.map((teamData, i) => (
                      <button
                        key={`t2-${i}`}
                        onClick={() => {
                          const v = i;
                          setCurrentMatch((p) => ({ ...p, t2: v }));
                          syncMatchToCloud(
                            null,
                            { ...currentMatch, t2: v },
                            null
                          );
                        }}
                        className={`w-full p-1.5 rounded-lg flex flex-col items-center justify-center transition-all min-h-[45px] ${
                          currentMatch.t2 === i
                            ? theme.bgSec + " text-white shadow-sm scale-[1.02]"
                            : "bg-white border border-slate-100 text-slate-500 hover:border-slate-300"
                        }`}
                      >
                        <span className="font-black text-[10px]">Time {i + 1}</span>
                        <span className={`text-[6px] font-bold opacity-80 mt-0.5 leading-tight text-center px-1 truncate w-full ${currentMatch.t2 === i ? "text-white" : "text-slate-400"}`}>
                           {teamData.filter(p => !p.isGhost).slice(0, 3).map(p => String(p.name || "").split(' ')[0]).join(', ')}
                           {teamData.filter(p => !p.isGhost).length > 3 ? ', ...' : ''}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest text-center">
                  Selecione os times para dar Pontos!
                </p>
              </div>

              {currentMatch.t1 !== "" &&
                currentMatch.t2 !== "" &&
                currentMatch.t1 !== currentMatch.t2 && (
                  <div className="animate-in zoom-in-95 duration-200 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-inner mb-5">
                    <p className="text-[9px] font-black text-slate-500 uppercase text-center mb-3 tracking-widest">
                      Resultado Final
                    </p>
                    <div
                      className={`grid ${
                        !isVolley ? "grid-cols-3" : "grid-cols-2"
                      } gap-2`}
                    >
                      <button
                        onClick={() =>
                          handleMatchResult(currentMatch.t1, false)
                        }
                        className={`py-3 ${theme.bgMain} text-white rounded-lg font-black text-[9px] uppercase shadow-sm active:scale-95 transition-transform`}
                      >
                        Venceu T{Number(currentMatch.t1) + 1}
                      </button>
                      {!isVolley && (
                        <button
                          onClick={() => handleMatchResult(null, true)}
                          className="py-3 bg-slate-200 text-slate-600 rounded-lg font-black text-[9px] uppercase shadow-sm hover:bg-slate-300 active:scale-95 transition-transform"
                        >
                          Empate
                        </button>
                      )}
                      <button
                        onClick={() =>
                          handleMatchResult(currentMatch.t2, false)
                        }
                        className={`py-3 ${theme.bgMain} text-white rounded-lg font-black text-[9px] uppercase shadow-sm active:scale-95 transition-transform`}
                      >
                        Venceu T{Number(currentMatch.t2) + 1}
                      </button>
                    </div>
                  </div>
                )}

              <div className="flex gap-2">
                <button
                  onClick={handleShareImage}
                  disabled={isGeneratingImage}
                  className="w-12 bg-blue-500 flex items-center justify-center text-white py-3.5 rounded-xl shadow-md active:scale-95 transition-all disabled:opacity-70"
                >
                  {isGeneratingImage ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Camera size={16} />
                  )}
                </button>
                <button
                  onClick={() => {
                    setConfirmedPlayers(activePlayers.map((p) => p.id));
                    setPresenceConfirmMode(true);
                  }}
                  className="flex-1 bg-slate-900 text-white py-3.5 rounded-xl font-black uppercase italic shadow-md flex items-center justify-center gap-1.5 text-xs active:scale-95 transition-all"
                >
                  <CheckCircle2 size={16} /> Encerrar e Salvar
                </button>
              </div>
              <button
                onClick={() =>
                  showConfirm(
                    "Cancelar e sair? O histórico de partidas não será salvo.",
                    async () => {
                      await setDoc(
                        doc(
                          db,
                          "artifacts",
                          appId,
                          "public",
                          "data",
                          "peladas",
                          currentPelada.id.toString()
                        ),
                        { activeMatch: null, draftMatch: null },
                        { merge: true }
                      );
                    }
                  )
                }
                className="w-full mt-4 py-2 text-[9px] font-black text-slate-400 uppercase italic hover:text-red-500 transition-colors tracking-widest"
              >
                Cancelar Tudo (Sair do Jogo)
              </button>
            </div>
          )}
        </section>
      )}

      {presenceConfirmMode && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 bg-slate-900/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 overflow-y-auto max-h-[90vh]">
            <h2
              className={`text-lg font-black italic uppercase mb-1 ${theme.textMain}`}
            >
              Confirmar Presença
            </h2>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-5">
              Apenas os marcados entrarão no Caixa.
            </p>
            <div className="space-y-1.5 mb-6">
              {sortedPlayersForConfirm.map((p) => {
                const isConf = confirmedPlayers.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() =>
                      setConfirmedPlayers(
                        isConf
                          ? confirmedPlayers.filter((id) => id !== p.id)
                          : [...confirmedPlayers, p.id]
                      )
                    }
                    className={`w-full p-3 rounded-xl flex items-center justify-between border-2 transition-all ${
                      isConf
                        ? `${theme.bgLight} ${theme.borderMain}`
                        : "bg-white opacity-50 grayscale border-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                       <span className="font-black text-xs uppercase italic text-left leading-none">
                         {String(p.name || "")}
                       </span>
                       <span className="text-[7.5px] font-black uppercase text-slate-400 bg-slate-100 px-1 py-0.5 rounded tracking-widest">
                          {p.type === "mensalista" ? "MEN" : "AV"}
                       </span>
                    </div>
                    {isConf ? (
                      <CheckSquare className={theme.textSec} size={18} />
                    ) : (
                      <Square className="text-slate-300" size={18} />
                    )}
                  </button>
                );
              })}
            </div>
            <button
              onClick={finishMatch}
              className={`w-full text-white py-3.5 rounded-xl font-black uppercase italic shadow-md active:scale-95 transition-all text-xs ${theme.bgMain}`}
            >
              Gravar no Histórico
            </button>
            <button
              onClick={() => setPresenceConfirmMode(false)}
              className="w-full text-slate-400 font-bold py-3 text-[9px] uppercase tracking-widest mt-1 hover:text-slate-600 transition-colors"
            >
              Voltar
            </button>
          </div>
        </div>
      )}

      {isRulesModalOpen && isAdmin && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200 p-3">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2
              className={`text-lg font-black uppercase mb-1 italic ${theme.textMain}`}
            >
              Regras
            </h2>
            <p className="text-[9px] text-slate-500 font-bold uppercase mb-4 tracking-widest leading-relaxed">
              Crie pares que <strong className="text-red-500">NUNCA</strong> caem no mesmo time no Sorteio.
            </p>

            <div className="space-y-3 mb-5 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <select
                className="w-full p-2.5 rounded-lg bg-white border border-slate-200 outline-none font-bold text-[10px] uppercase text-slate-700"
                value={ruleP1}
                onChange={(e) => setRuleP1(e.target.value)}
              >
                <option value="">Selecione Jogador 1</option>
                {peladaPlayers.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <div className="flex justify-center">
                <X size={14} className="text-slate-300" />
              </div>
              <select
                className="w-full p-2.5 rounded-lg bg-white border border-slate-200 outline-none font-bold text-[10px] uppercase text-slate-700"
                value={ruleP2}
                onChange={(e) => setRuleP2(e.target.value)}
              >
                <option value="">Selecione Jogador 2</option>
                {peladaPlayers.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <button
                onClick={addRule}
                className={`w-full py-2.5 mt-2 rounded-lg text-white font-black uppercase text-[9px] shadow-sm transition-all ${theme.bgSec}`}
              >
                + Adicionar Restrição
              </button>
            </div>

            <div className="space-y-2 mb-5">
              {incompatibilities.length === 0 ? (
                <p className="text-center text-slate-300 text-[9px] font-black uppercase tracking-widest py-3">Sem restrições</p>
              ) : (
                incompatibilities.map((pair, idx) => {
                  const p1 = peladaPlayers.find((p) => String(p.id) === String(pair.p1 || pair[0]))?.name || "?";
                  const p2 = peladaPlayers.find((p) => String(p.id) === String(pair.p2 || pair[1]))?.name || "?";
                  return (
                    <div key={idx} className="flex justify-between items-center p-3 bg-red-50 border border-red-100 rounded-lg">
                      <span className="text-[9px] font-black uppercase text-red-700">{p1} ⚔️ {p2}</span>
                      <button onClick={() => removeRule(idx)} className="text-red-300 hover:text-red-500 p-1 bg-white rounded-md">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
            <button
              onClick={() => setIsRulesModalOpen(false)}
              className="w-full py-3 bg-slate-100 text-slate-600 rounded-xl font-black uppercase text-[10px] hover:bg-slate-200 transition-colors"
            >
              Fechar Janela
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const FinanceTab = ({ currentPelada, peladaPlayers }) => {
  const { db, appId, showConfirm, theme, showAlert } = useContext(AppContext);
  const [activeFinTab, setActiveFinTab] = useState("caixa");
  const [isEditingFees, setIsEditingFees] = useState(false);
  const [newExpense, setNewExpense] = useState({
    description: "",
    value: "",
    type: "out",
  });
  const [paymentModal, setPaymentModal] = useState(null);
  const [showReport, setShowReport] = useState(false);
  const [showValues, setShowValues] = useState(true);

  const today = new Date();
  const currentMonthYearStr = `${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
  const [financeFilter, setFinanceFilter] = useState(currentMonthYearStr);

  const [tempData, setTempData] = useState(null);
  const avulsoPlans = useMemo(
    () => getAvulsoPlans(currentPelada),
    [currentPelada]
  );

  const formatMonthYear = (mmYyyy) => {
    if (!mmYyyy || typeof mmYyyy !== 'string') return "";
    const [m, y] = mmYyyy.split("/");
    if (!m || !y) return mmYyyy;
    const date = new Date(y, m - 1);
    const monthName = date.toLocaleString("pt-BR", { month: "long" });
    return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${y}`;
  };

  const availableFinanceMonths = useMemo(() => {
    if (!currentPelada) return [];
    const months = new Set();
    months.add(currentMonthYearStr); 
    (currentPelada.expenses || []).forEach(exp => {
       const d = new Date(exp.id);
       const mmYyyy = `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
       months.add(mmYyyy);
    });
    (currentPelada.paymentLog || []).forEach(log => {
       const parts = String(log.date || "").split("/");
       if (parts.length >= 3) {
           const m = parts[1];
           const y = parts[2].substring(0, 4);
           months.add(`${m}/${y}`);
       }
    });
    return Array.from(months).sort((a, b) => {
      const [mA, yA] = a.split("/");
      const [mB, yB] = b.split("/");
      return new Date(yB, mB - 1) - new Date(yA, mA - 1);
    });
  }, [currentPelada, currentMonthYearStr]);

  useEffect(() => {
    if (isEditingFees && currentPelada) {
      setTempData({
        monthlyFee: currentPelada.monthlyFee || 0,
        currentCash: currentPelada.currentCash || 0,
        avulsos: getAvulsoPlans(currentPelada),
      });
    }
  }, [isEditingFees, currentPelada]);

  const financialStats = useMemo(() => {
    if (!currentPelada) return { cash: 0, out: 0, pending: 0, incomes: 0 };
    const allTransactions = currentPelada.expenses || [];
    
    const totalOut = allTransactions.reduce((acc, e) => acc + (e.type === "out" ? Number(e.value) || 0 : 0), 0);
    const totalIncomes = allTransactions.reduce((acc, e) => acc + (e.type === "in" ? Number(e.value) || 0 : 0), 0);
    const cash = (Number(currentPelada.currentCash) || 0) + totalIncomes - totalOut;
    const pending = peladaPlayers.reduce((acc, p) => acc + (Number(p.debt) || 0), 0);

    let filteredOut = 0;
    let filteredIncomes = 0;
    allTransactions.forEach(exp => {
        const d = new Date(exp.id);
        const mmYyyy = `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
        if (financeFilter === "all" || financeFilter === mmYyyy) {
            if (exp.type === "out") filteredOut += Number(exp.value) || 0;
            if (exp.type === "in") filteredIncomes += Number(exp.value) || 0;
        }
    });

    return { cash, out: filteredOut, incomes: filteredIncomes, pending };
  }, [peladaPlayers, currentPelada, financeFilter]);

  const filteredExpenses = useMemo(() => {
    return (currentPelada?.expenses || []).filter(exp => {
        if (financeFilter === "all") return true;
        const d = new Date(exp.id);
        return financeFilter === `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    });
  }, [currentPelada?.expenses, financeFilter]);

  const filteredLogs = useMemo(() => {
    return (currentPelada?.paymentLog || []).filter(log => {
        if (financeFilter === "all") return true;
        const parts = String(log.date || "").split("/");
        if (parts.length >= 3) {
            return financeFilter === `${parts[1]}/${parts[2].substring(0, 4)}`;
        }
        return false;
    });
  }, [currentPelada?.paymentLog, financeFilter]);

  const handlePayment = async () => {
    const amt = Number(paymentModal.amount) || 0;
    const pUpd = peladaPlayers.find((p) => p.id === paymentModal.player.id);
    let nCash = Number(currentPelada.currentCash || 0),
      nDebt = Number(pUpd.debt || 0);
    let nDebtDetails = pUpd.debtDetails ? [...pUpd.debtDetails] : [];
    let detailsStr = "";

    if (paymentModal.mode === "pay") {
      nCash += amt;
      nDebt = Math.max(0, nDebt - amt);

      if (nDebt === 0) {
        detailsStr =
          "Quitação Total (" +
          nDebtDetails.map((d) => d.split(":")[0]).join(", ") +
          ")";
        nDebtDetails = [];
      } else if (
        paymentModal.selectedDetailIndices &&
        paymentModal.selectedDetailIndices.length > 0
      ) {
        const paidItems = paymentModal.selectedDetailIndices.map(
          (idx) => nDebtDetails[idx].split(":")[0]
        );
        detailsStr = paidItems.join(" + ");
        nDebtDetails = nDebtDetails.filter(
          (_, idx) => !paymentModal.selectedDetailIndices.includes(idx)
        );
      } else {
        detailsStr = "Pagamento Parcial Genérico";
      }
    } else if (paymentModal.mode === "refund") {
      nCash -= amt;
      nDebt += amt;
      nDebtDetails.push(
        `Estorno (R$ ${amt.toFixed(2)}): ${new Date().toLocaleDateString(
          "pt-BR"
        )}`
      );
      detailsStr = "Estorno de valor";
    } else if (paymentModal.mode === "add") {
      nDebt += amt;
      const dDesc = paymentModal.desc || "Cobrança Manual";
      nDebtDetails.push(
        `${dDesc} (R$ ${amt.toFixed(2)}): ${new Date().toLocaleDateString(
          "pt-BR"
        )}`
      );
      detailsStr = `Nova Cobrança: ${dDesc}`;
    } else {
      nDebt = amt;
      if (nDebt === 0) nDebtDetails = [];
      else nDebtDetails = [`Ajuste manual (R$ ${amt.toFixed(2)})`];
      detailsStr = "Ajuste manual de Dívida";
    }

    const newLog = {
      id: Date.now(),
      playerName: String(pUpd.name),
      amount: amt,
      mode: paymentModal.mode,
      date: new Date().toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      }),
      details: detailsStr,
    };

    await setDoc(
      doc(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "peladas",
        currentPelada.id.toString()
      ),
      {
        ...currentPelada,
        currentCash: nCash,
        paymentLog: [newLog, ...(currentPelada.paymentLog || [])],
      }
    );
    await setDoc(
      doc(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "players",
        pUpd.id.toString()
      ),
      {
        ...pUpd,
        debt: nDebt,
        debtDetails: nDebtDetails,
        paid: nDebt === 0,
        hasPlayedThisMonth: true,
      }
    );
    setPaymentModal(null);
  };

  const handleRevertPayment = (log) => {
    showConfirm("Estornar este pagamento? O valor será removido do caixa e a dívida retornará para o jogador.", async () => {
       const newLog = currentPelada.paymentLog.filter(l => l.id !== log.id);
       let newCash = Number(currentPelada.currentCash || 0);
       
       const pUpd = peladaPlayers.find(p => p.name === log.playerName);

       if (log.mode === "pay") {
          newCash -= Number(log.amount || 0);
          if (pUpd) {
             await setDoc(doc(db, "artifacts", appId, "public", "data", "players", pUpd.id.toString()), {
                debt: Number(pUpd.debt || 0) + Number(log.amount || 0),
                paid: false
             }, { merge: true });
          }
       } else if (log.mode === "refund") {
          newCash += Number(log.amount || 0);
          if (pUpd) {
             await setDoc(doc(db, "artifacts", appId, "public", "data", "players", pUpd.id.toString()), {
                debt: Math.max(0, Number(pUpd.debt || 0) - Number(log.amount || 0)),
                paid: Math.max(0, Number(pUpd.debt || 0) - Number(log.amount || 0)) === 0
             }, { merge: true });
          }
       } else if (log.mode === "add") {
          if (pUpd) {
             await setDoc(doc(db, "artifacts", appId, "public", "data", "players", pUpd.id.toString()), {
                debt: Math.max(0, Number(pUpd.debt || 0) - Number(log.amount || 0)),
                paid: Math.max(0, Number(pUpd.debt || 0) - Number(log.amount || 0)) === 0
             }, { merge: true });
          }
       }

       await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), {
         currentCash: newCash,
         paymentLog: newLog
       }, { merge: true });

       showAlert("Pagamento estornado com sucesso!");
    });
  };

  const handleForgiveCharge = (indexToRem) => {
    showConfirm(
      "Isentar esta cobrança? (Não vai gerar registro no extrato)",
      async () => {
        const pUpd = peladaPlayers.find((p) => p.id === paymentModal.player.id);
        let nDebtDetails = pUpd.debtDetails ? [...pUpd.debtDetails] : [];
        const det = nDebtDetails[indexToRem];

        let val = 0;
        const match = det.match(/\(R\$\s*([\d.]+)\)/);
        if (match) val = Number(match[1]);
        else {
          const detName = det.split(":")[0].trim();
          if (detName === "Mensalidade")
            val = Number(currentPelada?.monthlyFee || 0);
          else {
            const matchedPlan = avulsoPlans.find(
              (plan) => plan.name === detName
            );
            if (matchedPlan) val = Number(matchedPlan.fee || 0);
          }
        }

        let nDebt = Math.max(0, (Number(pUpd.debt) || 0) - val);
        nDebtDetails = nDebtDetails.filter((_, idx) => idx !== indexToRem);

        await setDoc(
          doc(
            db,
            "artifacts",
            appId,
            "public",
            "data",
            "players",
            pUpd.id.toString()
          ),
          {
            ...pUpd,
            debt: nDebt,
            debtDetails: nDebtDetails,
            paid: nDebt === 0,
          }
        );

        if (nDebt === 0) setPaymentModal(null);
        else {
          setPaymentModal((prev) => ({
            ...prev,
            player: { ...pUpd, debt: nDebt, debtDetails: nDebtDetails },
            amount: prev.selectedDetailIndices?.includes(indexToRem)
              ? 0
              : prev.amount,
            selectedDetailIndices: [],
          }));
        }
      }
    );
  };

  const handleForgiveAll = () => {
    showConfirm(
      "Zerar toda a dívida sem registrar no extrato? (Isentar)",
      async () => {
        const pUpd = peladaPlayers.find((p) => p.id === paymentModal.player.id);
        await setDoc(
          doc(
            db,
            "artifacts",
            appId,
            "public",
            "data",
            "players",
            pUpd.id.toString()
          ),
          {
            ...pUpd,
            debt: 0,
            debtDetails: [],
            paid: true,
          }
        );
        setPaymentModal(null);
      }
    );
  };

  if (showReport) {
    const totalEntradasLogs = filteredLogs.reduce((acc, log) => acc + (log.mode === "pay" ? Number(log.amount) : 0), 0);
    const totalSaidasLogs = filteredLogs.reduce((acc, log) => acc + (log.mode === "refund" ? Number(log.amount) : 0), 0);
    
    const totalEntradasTransacoes = filteredExpenses.reduce((acc, exp) => acc + (exp.type === "in" ? Number(exp.value) : 0), 0);
    const totalSaidasTransacoes = filteredExpenses.reduce((acc, exp) => acc + (exp.type === "out" ? Number(exp.value) : 0), 0);

    const totalEntradasPeriodo = totalEntradasLogs + totalEntradasTransacoes;
    const totalSaidasPeriodo = totalSaidasLogs + totalSaidasTransacoes;
    const balancoPeriodo = totalEntradasPeriodo - totalSaidasPeriodo;

    return (
      <div
        id="print-section"
        className="fixed inset-0 z-[9999] bg-white overflow-y-auto p-4 md:p-8 text-slate-800"
      >
        <style>{`
          @media print {
            body * { visibility: hidden; }
            #print-section, #print-section * { visibility: visible; }
            #print-section { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 0; }
            .no-print { display: none !important; }
          }
        `}</style>

        <div className="no-print flex justify-between items-center mb-6 border-b border-slate-200 pb-3">
          <button
            onClick={() => setShowReport(false)}
            className="px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-black text-[10px] uppercase shadow-sm"
          >
            ⬅ Voltar
          </button>
          <button
            onClick={() => window.print()}
            className={`px-5 py-2.5 text-white font-black text-[10px] uppercase rounded-xl shadow-sm flex items-center gap-1.5 ${theme.bgMain}`}
          >
            <Printer size={14} /> Imprimir / PDF
          </button>
        </div>

        <div className="max-w-4xl mx-auto font-sans">
          <h1
            className={`text-2xl font-black uppercase italic mb-1 ${theme.textMain}`}
          >
            Relatório Financeiro {financeFilter !== "all" ? `- ${formatMonthYear(financeFilter)}` : "Anual"}
          </h1>
          <h2 className="text-lg font-bold text-slate-500 mb-5">
            {currentPelada.name}
          </h2>

          <div className="bg-slate-50 p-4 rounded-xl mb-6 border border-slate-200">
            <p className="text-xs mb-1.5">
              <strong className="uppercase text-slate-500 text-[10px]">Gerado em:</strong>{" "}
              {new Date().toLocaleDateString("pt-BR")} às {new Date().toLocaleTimeString("pt-BR")}
            </p>
            <p className="text-xs mb-1.5">
              <strong className="uppercase text-slate-500 text-[10px]">Saldo Geral do Caixa (Hoje):</strong>{" "}
              <span className="text-indigo-600 font-black text-sm">R$ {financialStats.cash.toFixed(2)}</span>
            </p>
            
            <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-200">
               <div>
                  <p className="uppercase text-slate-500 text-[9px] font-bold">Entradas no Período</p>
                  <p className="text-emerald-600 font-black text-sm">R$ {totalEntradasPeriodo.toFixed(2)}</p>
               </div>
               <div>
                  <p className="uppercase text-slate-500 text-[9px] font-bold">Saídas no Período</p>
                  <p className="text-red-600 font-black text-sm">R$ {totalSaidasPeriodo.toFixed(2)}</p>
               </div>
               <div>
                  <p className="uppercase text-slate-500 text-[9px] font-bold">Balanço do Período</p>
                  <p className={`font-black text-sm ${balancoPeriodo >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                     {balancoPeriodo >= 0 ? "+" : ""} R$ {balancoPeriodo.toFixed(2)}
                  </p>
               </div>
            </div>
          </div>

          <h3 className="text-base font-black uppercase text-slate-800 border-b-2 border-slate-100 pb-1.5 mb-3 mt-6">Transações Gerais</h3>
          {filteredExpenses.length === 0 ? (
            <p className="text-slate-400 italic text-xs mb-6">Nenhuma transação registrada no período.</p>
          ) : (
            <table className="w-full text-left border-collapse mb-6 text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-500 uppercase text-[9px] tracking-wider">
                  <th className="p-2 border border-slate-200">Descrição</th>
                  <th className="p-2 border border-slate-200">Tipo</th>
                  <th className="p-2 border border-slate-200 text-right">Valor</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id}>
                    <td className="p-2 border border-slate-200 font-bold text-slate-700">{exp.description}</td>
                    <td className="p-2 border border-slate-200">{exp.type === "in" ? "Entrada" : "Saída"}</td>
                    <td className={`p-2 border border-slate-200 text-right font-black ${exp.type === "in" ? "text-emerald-600" : "text-red-600"}`}>
                      R$ {Number(exp.value).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-200 font-bold">
                <tr>
                  <td colSpan="2" className="p-2 text-right text-[10px] text-slate-500 uppercase">
                    Entradas: R$ {totalEntradasTransacoes.toFixed(2)} | Saídas: R$ {totalSaidasTransacoes.toFixed(2)}
                  </td>
                  <td className={`p-2 text-right font-black ${totalEntradasTransacoes - totalSaidasTransacoes >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    R$ {(totalEntradasTransacoes - totalSaidasTransacoes).toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          )}

          <h3 className="text-base font-black uppercase text-slate-800 border-b-2 border-slate-100 pb-1.5 mb-3 mt-6">Extrato de Jogadores</h3>
          {filteredLogs.length === 0 ? (
            <p className="text-slate-400 italic text-xs mb-6">Nenhum pagamento registrado no período.</p>
          ) : (
            <table className="w-full text-left border-collapse mb-6 text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-500 uppercase text-[9px] tracking-wider">
                  <th className="p-2 border border-slate-200">Data</th>
                  <th className="p-2 border border-slate-200">Atleta</th>
                  <th className="p-2 border border-slate-200">Operação</th>
                  <th className="p-2 border border-slate-200 text-right">Valor</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="p-2 border border-slate-200 text-slate-500">{log.date}</td>
                    <td className="p-2 border border-slate-200 font-black text-slate-800 uppercase">{log.playerName}</td>
                    <td className="p-2 border border-slate-200 text-[9px] font-bold uppercase">
                      {log.mode === "pay" ? "Recebimento" : log.mode === "refund" ? "Estorno" : log.mode === "add" ? "Nova Cobrança" : "Ajuste"}
                    </td>
                    <td className={`p-2 border border-slate-200 text-right font-black ${log.mode === "pay" ? "text-emerald-600" : log.mode === "refund" ? "text-red-600" : log.mode === "add" ? "text-orange-500" : "text-slate-600"}`}>
                      R$ {Number(log.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-200 font-bold">
                <tr>
                  <td colSpan="3" className="p-2 text-right text-[10px] text-slate-500 uppercase">
                    Recebimentos: R$ {totalEntradasLogs.toFixed(2)} | Estornos: R$ {totalSaidasLogs.toFixed(2)}
                  </td>
                  <td className={`p-2 text-right font-black ${totalEntradasLogs - totalSaidasLogs >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    R$ {(totalEntradasLogs - totalSaidasLogs).toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 mt-2 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 px-1 gap-2">
        <h2 className={`text-lg font-black italic uppercase leading-none ${theme.textMain}`}>
          Resumo Financeiro
        </h2>
        <div className="flex items-center gap-1.5">
          <select
            value={financeFilter}
            onChange={(e) => setFinanceFilter(e.target.value)}
            className="text-[8px] font-black uppercase text-slate-500 bg-white px-2 py-1.5 rounded-lg shadow-sm border border-slate-200 outline-none cursor-pointer"
          >
            <option value="all">🗓️ Todo o Histórico</option>
            {availableFinanceMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthYear(m)}
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowValues(!showValues)}
            className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors bg-white rounded-lg shadow-sm border border-slate-200"
          >
            {showValues ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <div
          className={`bg-white p-4 rounded-2xl border-b-4 shadow-sm ${theme.borderMain}`}
        >
          <p className="text-slate-400 text-[9px] font-black uppercase mb-1">
            Saldo Atual
          </p>
          <p
            className={`text-xl font-black italic leading-none ${theme.textMain}`}
          >
            {showValues
              ? `R$ ${Number(financialStats.cash || 0).toFixed(2)}`
              : "R$ •••••"}
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border-b-4 border-b-red-400 shadow-sm">
          <p className="text-slate-400 text-[9px] font-black uppercase mb-1">
            Saídas {financeFilter !== "all" && <span className="text-[7px] ml-1">({formatMonthYear(financeFilter)})</span>}
          </p>
          <p className="text-xl font-black text-red-600 italic leading-none">
            {showValues
              ? `R$ ${Number(financialStats.out || 0).toFixed(2)}`
              : "R$ •••••"}
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border-b-4 border-b-orange-400 shadow-sm">
          <p className="text-slate-400 text-[9px] font-black uppercase mb-1">
            Pendências
          </p>
          <p className="text-xl font-black text-orange-600 italic leading-none">
            {showValues
              ? `R$ ${Number(financialStats.pending || 0).toFixed(2)}`
              : "R$ •••••"}
          </p>
        </div>
      </div>

      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-3 border-b flex justify-between items-center bg-slate-50/50">
          <div className="flex gap-3 overflow-x-auto">
            <button
              onClick={() => setActiveFinTab("caixa")}
              className={`text-[9px] font-black uppercase transition-all whitespace-nowrap ${
                activeFinTab === "caixa"
                  ? theme.textSec + " border-b-2 " + theme.borderMain
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Caixa
            </button>
            <button
              onClick={() => setActiveFinTab("transactions")}
              className={`text-[9px] font-black uppercase transition-all whitespace-nowrap ${
                activeFinTab === "transactions"
                  ? theme.textSec + " border-b-2 " + theme.borderMain
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Transações
            </button>
            <button
              onClick={() => setActiveFinTab("extrato")}
              className={`text-[9px] font-black uppercase transition-all whitespace-nowrap ${
                activeFinTab === "extrato"
                  ? theme.textSec + " border-b-2 " + theme.borderMain
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Extrato
            </button>
          </div>
          <button
            onClick={() => setIsEditingFees(!isEditingFees)}
            className={`p-2 rounded-lg transition-all shadow-sm ${
              isEditingFees
                ? theme.bgSec + " text-white scale-110 rotate-90"
                : "bg-slate-100 text-slate-400 hover:bg-slate-200"
            }`}
          >
            <Settings size={14} />
          </button>
        </div>

        {isEditingFees && tempData && (
          <div
            className={`p-4 border-b animate-in fade-in ${theme.bgLight} ${theme.borderLight}`}
          >
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">
                  Mensalidade (R$)
                </label>
                <input
                  type="number"
                  className="w-full p-2.5 rounded-lg bg-white border border-slate-200 font-bold text-xs shadow-sm outline-none focus:border-indigo-400 transition-colors"
                  value={tempData.monthlyFee}
                  onChange={(e) =>
                    setTempData({ ...tempData, monthlyFee: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">
                  Fundo Inicial (R$)
                </label>
                <input
                  type="number"
                  className="w-full p-2.5 rounded-lg bg-white border border-slate-200 font-bold text-xs shadow-sm outline-none focus:border-indigo-400 transition-colors"
                  value={tempData.currentCash}
                  onChange={(e) =>
                    setTempData({ ...tempData, currentCash: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="mb-4 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
              <label className="text-[9px] font-black uppercase text-slate-800 mb-2 block border-b border-slate-100 pb-1">
                Planos Avulsos / Diárias
              </label>
              <div className="space-y-2">
                {tempData.avulsos.map((av, idx) => (
                  <div key={av.id} className="flex gap-1.5 items-center">
                    <input
                      type="text"
                      className="flex-[2] p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors"
                      value={av.name}
                      onChange={(e) => {
                        const newAv = [...tempData.avulsos];
                        newAv[idx].name = e.target.value;
                        setTempData({ ...tempData, avulsos: newAv });
                      }}
                      placeholder="Nome"
                    />
                    <input
                      type="number"
                      className="flex-1 p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors"
                      value={av.fee}
                      onChange={(e) => {
                        const newAv = [...tempData.avulsos];
                        newAv[idx].fee = e.target.value;
                        setTempData({ ...tempData, avulsos: newAv });
                      }}
                      placeholder="R$"
                    />
                    {idx > 0 && (
                      <button
                        onClick={() =>
                          setTempData({
                            ...tempData,
                            avulsos: tempData.avulsos.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="p-2.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors shadow-sm"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() =>
                    setTempData({
                      ...tempData,
                      avulsos: [
                        ...tempData.avulsos,
                        { id: "avulso_" + Date.now(), name: "", fee: "" },
                      ],
                    })
                  }
                  className="w-full py-2 border border-dashed border-slate-300 text-slate-500 rounded-lg font-bold text-[9px] uppercase hover:bg-slate-50 hover:border-slate-400 transition-colors shadow-sm"
                >
                  + Adicionar Plano
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={async () => {
                  await setDoc(
                    doc(
                      db,
                      "artifacts",
                      appId,
                      "public",
                      "data",
                      "peladas",
                      currentPelada.id.toString()
                    ),
                    {
                      ...currentPelada,
                      monthlyFee: Number(tempData.monthlyFee),
                      currentCash: Number(tempData.currentCash),
                      avulsoPlans: tempData.avulsos.map((a) => ({
                        ...a,
                        fee: Number(a.fee),
                      })),
                    }
                  );
                  setIsEditingFees(false);
                }}
                className={`flex-[2] py-2.5 rounded-lg text-white font-black uppercase text-[9px] shadow-sm active:scale-95 transition-transform ${theme.bgMain}`}
              >
                Salvar Valores
              </button>
              
              <button
                onClick={() =>
                  showConfirm(
                    "Virar o mês e lançar a mensalidade para TODOS os mensalistas no Caixa agora?",
                    async () => {
                      const currentMonthStr = new Date().toLocaleString("pt-BR", { month: "long" });
                      const fee = Number(tempData.monthlyFee || currentPelada.monthlyFee || 0);
                      const prs = peladaPlayers.map((p) => {
                        if (p.type === "mensalista" && p.admStatus !== "adm-isento" && fee > 0) {
                          const nDebt = (Number(p.debt) || 0) + fee;
                          const nDetails = p.debtDetails ? [...p.debtDetails] : [];
                          nDetails.push(`Mensalidade (R$ ${fee.toFixed(2)}): ${currentMonthStr}`);
                          return setDoc(
                            doc(
                              db,
                              "artifacts",
                              appId,
                              "public",
                              "data",
                              "players",
                              p.id.toString()
                            ),
                            {
                              debt: nDebt,
                              debtDetails: nDetails,
                              paid: false,
                              hasPlayedThisMonth: true,
                            },
                            { merge: true }
                          );
                        }
                        return setDoc(
                          doc(
                            db,
                            "artifacts",
                            appId,
                            "public",
                            "data",
                            "players",
                            p.id.toString()
                          ),
                          { hasPlayedThisMonth: false },
                          { merge: true }
                        );
                      });
                      await Promise.all(prs);
                      setIsEditingFees(false);
                      showAlert(
                        "Mês virado! A cobrança de todos os mensalistas já foi lançada no Caixa."
                      );
                    }
                  )
                }
                className="flex-[3] py-2.5 rounded-lg bg-orange-500 text-white font-black uppercase text-[9px] flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform"
              >
                <Calendar size={14} /> Virar Mês
              </button>
            </div>
          </div>
        )}

        <div className="divide-y divide-slate-100">
          {activeFinTab === "caixa" &&
            peladaPlayers
              .filter((p) => Number(p.debt || 0) > 0 || p.hasPlayedThisMonth || p.type === "mensalista")
              .sort((a, b) => (Number(b.debt) || 0) - (Number(a.debt) || 0))
              .map((player) => {
                let typeDisplay =
                  player.type === "mensalista" ? "Mensalista" : player.type;
                const matchedPlan = avulsoPlans.find(
                  (pl) => pl.id === player.type
                );
                if (matchedPlan) typeDisplay = matchedPlan.name;

                return (
                  <div
                    key={player.id}
                    className="p-3 px-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-xl shadow-sm ${
                          Number(player.debt || 0) === 0
                            ? "bg-emerald-100 text-emerald-600"
                            : "bg-red-50 text-red-500"
                        }`}
                      >
                        {Number(player.debt || 0) === 0 ? (
                          <CheckCircle2 size={18} />
                        ) : (
                          <XCircle size={18} />
                        )}
                      </div>
                      <div>
                        <h3 className="font-black text-xs uppercase italic text-slate-800 leading-tight">
                          {String(player.name || "")}
                        </h3>
                        <p className="text-[8px] font-black opacity-50 uppercase tracking-widest mt-0.5">
                          {typeDisplay}{" "}
                          {showValues
                            ? `• R$ ${Number(player.debt || 0).toFixed(
                                2
                              )}`
                            : ""}
                        </p>
                        {player.debtDetails &&
                          player.debtDetails.length > 0 &&
                          Number(player.debt) > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1 max-w-[200px]">
                              {player.debtDetails.map((det, i) => (
                                <span
                                  key={i}
                                  className="text-[7px] font-black bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded uppercase"
                                >
                                  {det}
                                </span>
                              ))}
                            </div>
                          )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {player.type === "mensalista" &&
                        !player.hasPlayedThisMonth &&
                        player.admStatus !== "adm-isento" &&
                        Number(player.debt || 0) === 0 && (
                          <button
                            onClick={async () => {
                              const fee = Number(currentPelada?.monthlyFee || 0);
                              if (fee <= 0) return;
                              const currentMonthStr = new Date().toLocaleString("pt-BR", { month: "long" });
                              const nDebt = (Number(player.debt) || 0) + fee;
                              const nDetails = player.debtDetails ? [...player.debtDetails] : [];
                              nDetails.push(`Mensalidade (R$ ${fee.toFixed(2)}): ${currentMonthStr}`);
                              await setDoc(
                                doc(db, "artifacts", appId, "public", "data", "players", player.id.toString()),
                                { debt: nDebt, debtDetails: nDetails, paid: false, hasPlayedThisMonth: true },
                                { merge: true }
                              );
                            }}
                            className="px-2.5 py-2 rounded-lg text-[8px] font-black bg-orange-100 text-orange-700 hover:bg-orange-200 shadow-sm active:scale-95 transition-all uppercase"
                            title="Gerar mensalidade deste mês sem precisar jogar"
                          >
                            + Cobrar Mês
                          </button>
                        )}
                      <button
                        onClick={() =>
                          setPaymentModal({
                            isOpen: true,
                            player,
                            amount: player.debt || "",
                            mode: "pay",
                            selectedDetailIndices: [],
                            desc: ""
                          })
                        }
                        className={`px-4 py-2 rounded-lg text-[9px] font-black ${theme.bgMain} text-white shadow-sm active:scale-95 transition-transform`}
                      >
                        GERIR
                      </button>
                    </div>
                  </div>
                );
              })}

          {activeFinTab === "transactions" && (
            <div className="p-4">
              <div className="flex gap-1.5 mb-3 p-1 bg-slate-100 rounded-xl shadow-inner">
                <button
                  onClick={() => setNewExpense({ ...newExpense, type: "out" })}
                  className={`flex-1 py-2 rounded-lg font-black text-[9px] uppercase transition-all ${
                    newExpense.type === "out"
                      ? "bg-white shadow-sm text-red-600 scale-105"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  Saída
                </button>
                <button
                  onClick={() => setNewExpense({ ...newExpense, type: "in" })}
                  className={`flex-1 py-2 rounded-lg font-black text-[9px] uppercase transition-all ${
                    newExpense.type === "in"
                      ? "bg-white shadow-sm text-emerald-600 scale-105"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  Entrada
                </button>
              </div>
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  placeholder="Descrição"
                  className="flex-[2] p-2.5 bg-slate-50 rounded-lg outline-none font-bold text-xs border border-transparent focus:border-indigo-200 transition-all shadow-sm"
                  value={newExpense.description}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      description: e.target.value,
                    })
                  }
                />
                <input
                  type="number"
                  placeholder="R$"
                  className="flex-1 w-20 p-2.5 bg-slate-50 rounded-lg outline-none font-black text-xs border border-transparent focus:border-indigo-200 transition-all shadow-sm"
                  value={newExpense.value}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, value: e.target.value })
                  }
                />
                <button
                  onClick={async () => {
                    if (!newExpense.description || !newExpense.value) return;
                    await setDoc(
                      doc(
                        db,
                        "artifacts",
                        appId,
                        "public",
                        "data",
                        "peladas",
                        currentPelada.id.toString()
                      ),
                      {
                        ...currentPelada,
                        expenses: [
                          {
                            id: Date.now(),
                            description: String(newExpense.description),
                            value: Number(newExpense.value),
                            type: newExpense.type,
                          },
                          ...(currentPelada.expenses || []),
                        ],
                      }
                    );
                    setNewExpense({
                      description: "",
                      value: "",
                      type: newExpense.type,
                    });
                  }}
                  className={`${
                    newExpense.type === "out"
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-emerald-500 hover:bg-emerald-600"
                  } text-white p-2.5 px-4 rounded-lg shadow-sm active:scale-90 transition-transform`}
                >
                  <Plus size={16} />
                </button>
              </div>
              <div className="space-y-2">
                {filteredExpenses.map((exp) => (
                  <div
                    key={exp.id}
                    className={`flex justify-between items-center p-3 bg-white rounded-xl border ${
                      exp.type === "in"
                        ? "border-emerald-100"
                        : "border-red-100"
                    } shadow-sm animate-in slide-in-from-right-4 duration-300`}
                  >
                    <p className="font-black text-slate-800 italic text-[10px] uppercase">
                      {String(exp.description || "")}
                    </p>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-black italic text-xs ${
                          exp.type === "in"
                            ? "text-emerald-600"
                            : "text-red-600"
                        }`}
                      >
                        {exp.type === "in" ? "+" : "-"}{" "}
                        {showValues
                          ? `R$ ${Number(exp.value || 0).toFixed(2)}`
                          : "R$ •••••"}
                      </span>
                      <button
                        onClick={() =>
                          showConfirm("Eliminar registo?", async () => {
                            const ne = currentPelada.expenses.filter(
                              (x) => x.id !== exp.id
                            );
                            await setDoc(
                              doc(
                                db,
                                "artifacts",
                                appId,
                                "public",
                                "data",
                                "peladas",
                                currentPelada.id.toString()
                              ),
                              { ...currentPelada, expenses: ne }
                            );
                          })
                        }
                        className="p-1.5 bg-slate-50 rounded-md text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
                {filteredExpenses.length === 0 && (
                  <p className="text-center text-slate-400 font-bold uppercase text-[9px] py-3">Sem transações no período</p>
                )}
              </div>
            </div>
          )}

          {activeFinTab === "extrato" && (
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  Histórico {financeFilter !== "all" ? "do Mês" : "Geral"}
                </p>
                <button
                  onClick={() => setShowReport(true)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[8.5px] font-black uppercase shadow-sm active:scale-95 transition-all ${theme.bgLight} ${theme.textSec}`}
                >
                  <Printer size={12} /> Relatório PDF
                </button>
              </div>

              {filteredLogs.length === 0 ? (
                <div className="py-8 text-center text-slate-300 font-black uppercase italic tracking-widest text-[10px]">
                  Nenhum pagamento recebido
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100 shadow-sm animate-in slide-in-from-right-4"
                    >
                      <div>
                        <p className="font-black text-slate-800 text-[10px] uppercase leading-tight">
                          {log.playerName}
                        </p>
                        <p className="text-[7.5px] font-bold text-slate-500 uppercase mt-0.5">
                          {log.date} • {log.details}
                        </p>
                      </div>
                      <div className="flex items-center">
                        <div className="flex flex-col items-end">
                          <span
                            className={`font-black italic text-xs ${
                              log.mode === "pay"
                                ? "text-emerald-600"
                                : log.mode === "refund"
                                ? "text-red-600"
                                : log.mode === "add"
                                ? "text-orange-500"
                                : "text-slate-600"
                            }`}
                          >
                            {log.mode === "pay"
                              ? "+"
                              : log.mode === "refund"
                              ? "-"
                              : ""}{" "}
                            {showValues
                              ? `R$ ${Number(log.amount).toFixed(2)}`
                              : "R$ •••••"}
                          </span>
                          <span
                            className={`text-[6.5px] font-black uppercase px-1.5 py-0.5 rounded mt-1 tracking-widest ${
                              log.mode === "pay"
                                ? "bg-emerald-50 text-emerald-600"
                                : log.mode === "refund"
                                ? "bg-red-50 text-red-600"
                                : log.mode === "add"
                                ? "bg-orange-50 text-orange-600"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {log.mode === "pay"
                              ? "Recebido"
                              : log.mode === "refund"
                              ? "Estornado"
                              : log.mode === "add"
                              ? "Nova Cobrança"
                              : "Ajuste"}
                          </span>
                        </div>
                        <button
                          onClick={() => handleRevertPayment(log)}
                          className="ml-2 p-1.5 bg-red-50 text-red-500 rounded-md hover:bg-red-100 transition-colors"
                          title="Estornar (Desfazer Operação)"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {paymentModal && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-3 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h2
              className={`text-lg font-black uppercase mb-1 italic ${theme.textMain}`}
            >
              Caixa
            </h2>
            <p className="text-[9px] text-slate-500 font-bold uppercase mb-4 tracking-widest">
              {String(paymentModal.player?.name || "")}
            </p>

            <div className="flex gap-1.5 mb-4 p-1 bg-slate-100 rounded-xl shadow-inner">
              {["pay", "refund", "add"].map((m) => (
                <button
                  key={m}
                  onClick={() =>
                    setPaymentModal({
                      ...paymentModal,
                      mode: m,
                      amount: m === "pay" || m === "refund" ? paymentModal.player?.debt || "" : "",
                      selectedDetailIndices: [],
                      desc: ""
                    })
                  }
                  className={`flex-1 py-2.5 rounded-lg font-black text-[8px] uppercase transition-all ${
                    paymentModal.mode === m
                      ? theme.bgSec + " text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {m === "pay"
                    ? "Receber"
                    : m === "refund"
                    ? "Estornar"
                    : "+ Lançar Dívida"}
                </button>
              ))}
            </div>

            {paymentModal.mode === "pay" &&
              paymentModal.player?.debtDetails?.length > 0 &&
              Number(paymentModal.player.debt) > 0 && (
                <div className="mb-4 space-y-1.5">
                  <p className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest text-center mb-2">
                    Selecione para Pagar
                  </p>
                  {paymentModal.player.debtDetails.map((det, i) => {
                    let val = 0;
                    const match = det.match(/\(R\$\s*([\d.]+)\)/);
                    if (match) val = Number(match[1]);
                    else {
                      const detName = det.split(":")[0].trim();
                      if (detName === "Mensalidade")
                        val = Number(currentPelada?.monthlyFee || 0);
                      else {
                        const matchedPlan = avulsoPlans.find(
                          (plan) => plan.name === detName
                        );
                        if (matchedPlan) val = Number(matchedPlan.fee || 0);
                      }
                    }

                    const isSelected = (
                      paymentModal.selectedDetailIndices || []
                    ).includes(i);

                    return (
                      <div key={i} className="flex gap-1.5">
                        <button
                          onClick={() => {
                            let newIndices =
                              paymentModal.selectedDetailIndices || [];
                            if (newIndices.includes(i))
                              newIndices = newIndices.filter(
                                (index) => index !== i
                              );
                            else newIndices = [...newIndices, i];

                            let newAmount = 0;
                            if (newIndices.length === 0) {
                              newAmount = paymentModal.player.debt;
                            } else {
                              newIndices.forEach((idx) => {
                                const d = paymentModal.player.debtDetails[idx];
                                let subVal = 0;
                                const subMatch = d.match(/\(R\$\s*([\d.]+)\)/);
                                if (subMatch) subVal = Number(subMatch[1]);
                                else {
                                  const dName = d.split(":")[0].trim();
                                  if (dName === "Mensalidade")
                                    subVal = Number(
                                      currentPelada?.monthlyFee || 0
                                    );
                                  else {
                                    const mPlan = avulsoPlans.find(
                                      (plan) => plan.name === dName
                                    );
                                    if (mPlan) subVal = Number(mPlan.fee || 0);
                                  }
                                }
                                newAmount += subVal;
                              });
                            }
                            setPaymentModal({
                              ...paymentModal,
                              amount: newAmount,
                              selectedDetailIndices: newIndices,
                            });
                          }}
                          className={`flex-1 p-2.5 rounded-xl border-2 text-left flex justify-between items-center transition-all ${
                            isSelected
                              ? "border-indigo-400 bg-indigo-50 shadow-sm"
                              : "border-slate-100 bg-white hover:border-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                                isSelected
                                  ? "bg-indigo-500 border-indigo-500 text-white"
                                  : "border-slate-300"
                              }`}
                            >
                              {isSelected && <CheckCircle2 size={12} />}
                            </div>
                            <span className="text-[9px] font-black uppercase text-slate-700">
                              {det.split(":")[0]}
                            </span>
                          </div>
                          <span className="text-[10px] font-black text-emerald-600">
                            R$ {val.toFixed(2)}
                          </span>
                        </button>
                        <button
                          onClick={() => handleForgiveCharge(i)}
                          className="w-10 flex items-center justify-center rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors shadow-sm"
                          title="Isentar (Não vai pro extrato)"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

            {paymentModal.mode === "add" && (
              <input
                type="text"
                className="w-full p-3 rounded-xl bg-slate-50 mb-2 text-center font-bold text-xs outline-none border border-slate-200 focus:border-indigo-400 transition-all shadow-inner"
                placeholder="Ex: Diferença Mensalidade"
                value={paymentModal.desc || ""}
                onChange={(e) =>
                  setPaymentModal({
                    ...paymentModal,
                    desc: e.target.value,
                  })
                }
              />
            )}

            <input
              type="number"
              className={`w-full p-4 rounded-xl bg-slate-50 mb-4 text-center font-black text-2xl outline-none border-2 border-transparent ${theme.ring} shadow-inner`}
              value={paymentModal.amount}
              onChange={(e) =>
                setPaymentModal({
                  ...paymentModal,
                  amount: e.target.value,
                  selectedDetailIndices: [],
                })
              }
              placeholder="0.00"
            />

            <button
              onClick={handlePayment}
              className={`w-full py-3.5 rounded-xl text-white font-black uppercase italic shadow-md active:scale-95 transition-all text-xs ${theme.bgMain}`}
            >
              Confirmar Operação
            </button>

            {paymentModal.mode === "add" && (
              <button
                onClick={handleForgiveAll}
                className="w-full mt-3 py-3 rounded-lg bg-red-50 text-red-600 font-black uppercase text-[9px] tracking-widest hover:bg-red-100 transition-colors border border-red-100"
              >
                🚫 Zerar Dívida (Isentar)
              </button>
            )}

            <button
              onClick={() => setPaymentModal(null)}
              className="w-full py-3 text-slate-400 font-bold text-[9px] uppercase mt-1 tracking-widest transition-colors hover:text-slate-600"
            >
              Fechar Janela
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const RankingAndHistoryTabs = ({ currentPelada, peladaPlayers, activeTab }) => {
  const { theme, db, appId, isAdmin, showAlert, showConfirm } = useContext(AppContext);
  const [rankingFilter, setRankingFilter] = useState("all");
  const [rankingSortBy, setRankingSortBy] = useState("wins");
  const [rankingMinMatches, setRankingMinMatches] = useState(0);

  const availableMonths = useMemo(() => {
    if (!currentPelada?.history) return [];
    const months = new Set();
    currentPelada.history.forEach((session) => {
      const parts = String(session.date || "").split("/");
      if (parts.length >= 3) {
        months.add(`${parts[1]}/${parts[2]}`);
      }
    });
    return Array.from(months).sort((a, b) => {
      const [mA, yA] = a.split("/");
      const [mB, yB] = b.split("/");
      return new Date(yB, mB - 1) - new Date(yA, mA - 1);
    });
  }, [currentPelada?.history]);

  const formatMonth = (mmYyyy) => {
    const [m, y] = mmYyyy.split("/");
    const date = new Date(y, m - 1);
    const monthName = date.toLocaleString("pt-BR", { month: "long" });
    return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${y}`;
  };

  const processedRanking = useMemo(() => {
    let stats = {};
    peladaPlayers.forEach(
      (p) =>
        (stats[p.id] = {
          id: p.id,
          name: String(p.name || ""),
          wins: 0,
          matches: 0,
          gender: p.gender,
        })
    );
    if (!currentPelada?.history) return [];

    currentPelada.history.forEach((session) => {
      const parts = String(session.date || "").split("/");
      if (parts.length < 3) return;
      if (
        rankingFilter !== "all" &&
        rankingFilter !== `${parts[1]}/${parts[2]}`
      )
        return;

      if (session.playerStats) {
        Object.keys(session.playerStats).forEach((pId) => {
          if (stats[pId]) {
            stats[pId].wins += session.playerStats[pId].wins || 0;
            stats[pId].matches += session.playerStats[pId].matches || 0;
          }
        });
      }
    });

    return Object.values(stats)
      .filter((p) => p.matches >= rankingMinMatches)
      .sort((a, b) => {
        if (rankingSortBy === "wins") {
          if (b.wins !== a.wins) return b.wins - a.wins;
          return b.matches - a.matches;
        } else if (rankingSortBy === "winRate") {
          const rateA = a.matches > 0 ? a.wins / a.matches : 0;
          const rateB = b.matches > 0 ? b.wins / b.matches : 0;
          if (rateB !== rateA) return rateB - rateA;
          return b.matches - a.matches;
        } else {
          return b.matches - a.matches;
        }
      });
  }, [
    currentPelada?.history,
    peladaPlayers,
    rankingFilter,
    rankingSortBy,
    rankingMinMatches,
  ]);

  return (
    <div className="space-y-3 mt-2 animate-in fade-in duration-500">
      {activeTab === "ranking" && (
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4 px-1">
            <div>
              <h2
                className={`text-base font-black italic uppercase ${theme.textMain}`}
              >
                Ranking
              </h2>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                Estatísticas
              </p>
            </div>
            <Award className={theme.textSec} size={24} />
          </div>

          <div className="bg-slate-50 p-3 rounded-xl mb-4 shadow-inner border border-slate-100">
            <div className="flex flex-col md:flex-row gap-2 mb-3">
              <div className="flex-1">
                <select
                  value={rankingFilter}
                  onChange={(e) => setRankingFilter(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white border border-slate-200 outline-none font-bold text-[10px] uppercase text-slate-700 shadow-sm"
                >
                  <option value="all">Todo Histórico</option>
                  {availableMonths.map((m) => (
                    <option key={m} value={m}>
                      {formatMonth(m)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <select
                  value={rankingSortBy}
                  onChange={(e) => setRankingSortBy(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white border border-slate-200 outline-none font-bold text-[10px] uppercase text-slate-700 shadow-sm"
                >
                  <option value="wins">Mais Vitórias</option>
                  <option value="winRate">% Aproveitamento</option>
                  <option value="matches">Mais Jogos</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[9px] font-black uppercase text-slate-500 flex-1">
                Mínimo de Partidas:
              </label>
              <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-sm">
                 <button onClick={() => setRankingMinMatches(Math.max(0, rankingMinMatches - 1))} className="px-3 py-1.5 text-slate-400 font-black hover:text-slate-600 transition-colors">-</button>
                 <span className="w-8 text-center text-[10px] font-black text-slate-700">{rankingMinMatches}</span>
                 <button onClick={() => setRankingMinMatches(rankingMinMatches + 1)} className="px-3 py-1.5 text-slate-400 font-black hover:text-slate-600 transition-colors">+</button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {processedRanking.map((p, idx) => {
              const winRate =
                p.matches > 0 ? ((p.wins / p.matches) * 100).toFixed(1) : 0;
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-2.5 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-slate-200 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center font-black italic text-[10px] shadow-inner ${
                        idx === 0
                          ? "bg-yellow-100 text-yellow-600 border border-yellow-200"
                          : idx === 1
                          ? "bg-slate-200 text-slate-500 border border-slate-300"
                          : idx === 2
                          ? "bg-orange-100 text-orange-600 border border-orange-200"
                          : "bg-slate-50 text-slate-400"
                      }`}
                    >
                      {idx + 1}º
                    </div>
                    <div>
                      <h3 className="font-black text-[11px] uppercase italic text-slate-800 leading-none">
                        {p.name}
                      </h3>
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                        {p.matches} Partidas
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-black text-base italic leading-none ${theme.textMain}`}>
                      {p.wins}
                      <span className="text-[8px] text-slate-400 ml-0.5">
                        V
                      </span>
                    </p>
                    <p className="text-[7px] font-black uppercase text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded tracking-widest inline-block mt-1">
                      {winRate}% Aprov
                    </p>
                  </div>
                </div>
              );
            })}
            {processedRanking.length === 0 && (
              <p className="text-center text-slate-400 font-bold uppercase text-[9px] py-4">
                Nenhum jogador listado
              </p>
            )}
          </div>
        </section>
      )}

      {activeTab === "historico" && (
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4 px-1">
            <div>
              <h2
                className={`text-base font-black italic uppercase ${theme.textMain}`}
              >
                Histórico
              </h2>
            </div>
            <HistoryIcon className={theme.textSec} size={24} />
          </div>

          <div className="space-y-2.5">
            {!currentPelada.history || currentPelada.history.length === 0 ? (
              <div className="py-12 text-center text-slate-300">
                <HistoryIcon size={36} className="mx-auto mb-3 opacity-50" />
                <p className="font-black uppercase italic tracking-widest text-[10px]">
                  Vazio
                </p>
              </div>
            ) : (
              currentPelada.history.map((session, sIdx) => {
                const totalPlayers = session.confirmedIds
                  ? session.confirmedIds.length
                  : session.playerStats
                  ? Object.keys(session.playerStats).length
                  : 0;
                  
                const playersThisSession = session.playerStats 
                  ? Object.values(session.playerStats).sort((a,b) => b.wins - a.wins) 
                  : [];

                return (
                  <div
                    key={session.id || sIdx}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-100 shadow-sm flex flex-col"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-black text-xs uppercase italic text-slate-800">
                          {session.date}
                        </h4>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-0.5 inline-block">
                          {totalPlayers} Participantes • Sorteio: {session.mode}
                        </span>
                      </div>
                      {isAdmin && (
                        <button
                          onClick={() =>
                            showConfirm(
                              "Apagar registro desta pelada? (Não altera caixa, apenas ranking)",
                              async () => {
                                const newHistory = currentPelada.history.filter(
                                  (h) => h.id !== session.id
                                );
                                await setDoc(
                                  doc(
                                    db,
                                    "artifacts",
                                    appId,
                                    "public",
                                    "data",
                                    "peladas",
                                    currentPelada.id.toString()
                                  ),
                                  { history: newHistory },
                                  { merge: true }
                                );
                              }
                            )
                          }
                          className="p-2 bg-white text-red-500 rounded-md shadow-sm hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    {playersThisSession.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1 border-t border-slate-200 pt-2">
                        {playersThisSession.map((p, pIdx) => {
                          if (!p) return null;
                          const safeName = String(p.name || "Jogador");
                          const matchesText = p.matches > 0 ? `${p.matches}J` : '';
                          const winsText = p.wins > 0 ? `${p.wins}V` : '0V';
                          const statsStr = p.matches > 0 ? `(${winsText} - ${matchesText})` : (p.wins > 0 ? `(${winsText})` : '');
                          
                          return (
                            <span key={pIdx} className={`text-[7.5px] px-1.5 py-0.5 rounded font-black uppercase tracking-widest ${p.wins > 0 ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-slate-200 text-slate-500 border border-slate-300'}`}>
                              {safeName.split(' ')[0]} {statsStr}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}
    </div>
  );
};

const CommunicationTab = ({ currentPelada, peladaPlayers }) => {
  const { theme, showAlert, db, appId } = useContext(AppContext);
  const [isSending, setIsSending] = useState(false);
  const [customMsg, setCustomMsg] = useState("");

  // =========================================================
  // NOVOS ESTADOS: BOT MULTI-SESSÃO E GRUPOS
  // =========================================================
  const [botStatus, setBotStatus] = useState('disconnected'); // 'disconnected', 'loading', 'qr', 'connected'
  const [qrCode, setQrCode] = useState(null);
  const [groups, setGroups] = useState([]);
  const [isFetchingGroups, setIsFetchingGroups] = useState(false);

  // Altere para a URL correta do seu Render se necessário
  const BOT_URL = "https://bot-volei-ifyu.onrender.com"; // <-- SEM barra no final
  const API_KEY = "gestor-pelada-secreto-123"; // Mesma senha colocada no backend

  // Função para salvar as edições do Churrasco/Evento no Firebase
  const handleEventChange = async (field, value) => {
    const newEvent = { ...(currentPelada.event || {}), [field]: value };
    await setDoc(
      doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()),
      { event: newEvent },
      { merge: true }
    );
  };

  // =========================================================
  // FUNÇÕES DO BOT (COMUNICAÇÃO COM NODE.JS)
  // =========================================================
  const checkConnection = async () => {
    setBotStatus('loading');
    try {
      const res = await fetch(`${BOT_URL}/api/bot/connect/${currentPelada.id}`, {
        method: 'POST',
        headers: { 'x-api-key': API_KEY }
      });
      const data = await res.json();
      if (data.status === 'qr') {
        setQrCode(data.qrUrl);
        setBotStatus('qr');
      } else if (data.status === 'connected') {
        setBotStatus('connected');
        fetchGroupsList();
      } else {
        throw new Error(data.mensagem || "Falha");
      }
    } catch (e) {
      setBotStatus('disconnected');
      showAlert("❌ Erro ao conectar com o servidor do Bot.");
    }
  };

  const fetchGroupsList = async () => {
    setIsFetchingGroups(true);
    try {
      const res = await fetch(`${BOT_URL}/api/bot/groups/${currentPelada.id}`, {
        headers: { 'x-api-key': API_KEY }
      });
      const data = await res.json();
      if (data.groups) setGroups(data.groups);
    } catch (e) {
      showAlert("❌ Erro ao buscar a lista de grupos.");
    }
    setIsFetchingGroups(false);
  };

  const disconnectBot = async () => {
    setBotStatus('loading');
    try {
      await fetch(`${BOT_URL}/api/bot/disconnect/${currentPelada.id}`, {
        method: 'POST',
        headers: { 'x-api-key': API_KEY }
      });
    } catch (e) {}
    setBotStatus('disconnected');
    setQrCode(null);
    setGroups([]);
    showAlert("Bot desconectado e sessão apagada com sucesso!");
  };

  const sendRequest = async () => {
    if (!currentPelada.whatsappJid) {
      showAlert("❌ Selecione um Grupo Destino na seção do Bot primeiro!");
      return;
    }
    if (!customMsg) {
      showAlert("❌ Gere a lista primeiro antes de disparar.");
      return;
    }

    setIsSending(true);
    try {
      const res = await fetch(`${BOT_URL}/api/bot/send/${currentPelada.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': API_KEY },
        body: JSON.stringify({ text: customMsg, groupId: currentPelada.whatsappJid })
      });
      if (res.ok) showAlert("✅ Mensagem enviada pelo Bot para o grupo!");
      else showAlert("❌ Erro ao enviar a mensagem. O bot pode estar desconectado.");
    } catch (error) {
      showAlert("❌ Erro de conexão com o Bot. Verifique se ele está online.");
    }
    setIsSending(false);
  };

  // =========================================================
  // GERADORES DE TEXTO (AGORA INCLUINDO O EVENTO/CHURRASCO)
  // =========================================================
  const handleSendDebtList = () => {
    const devedores = peladaPlayers.filter(p => Number(p.debt || 0) > 0);
    if (devedores.length === 0) {
      showAlert("Não há ninguém com dívida pendente!");
      return;
    }

    let texto = `*💰 Pendências Financeiras - ${currentPelada.name}*\n\n`;
    let totalDívida = 0;
    devedores.forEach((p, idx) => {
      texto += `${idx + 1}. *${p.name}* - R$ ${Number(p.debt).toFixed(2)}\n`;
      totalDívida += Number(p.debt);
    });
    texto += `\n*Total a receber:* R$ ${totalDívida.toFixed(2)}\n`;
    
    if (currentPelada.paymentMethod) {
       texto += `----------------------\n*Pagamento:*\n${currentPelada.paymentMethod}\n`;
    }
    texto += `_Após o pagamento, mandem o comprovante para darmos baixa no app!_`;

    setCustomMsg(texto);
  };

  const gerarListaSemanalLocal = () => {
    const gameDayNum = currentPelada.gameDay !== undefined ? currentPelada.gameDay : 3;
    const diaDataFormatada = getNextDayOfWeek(gameDayNum);
    const mensalistas = peladaPlayers.filter(p => p.type === 'mensalista').sort((a,b) => String(a.name).localeCompare(String(b.name)));
    const isVolley = String(currentPelada?.sport || "futebol").trim().toLowerCase() === "volei";
    
    let texto = `*${currentPelada.name} - ${diaDataFormatada}`;
    if (currentPelada.startTime && currentPelada.endTime) {
        texto += ` - ${currentPelada.startTime} às ${currentPelada.endTime}`;
    }
    texto += `*\n`;
    
    if (currentPelada.location || currentPelada.court) {
        let locStr = currentPelada.location || "";
        if (currentPelada.court) locStr += locStr ? ` - Quadra ${currentPelada.court}` : `Quadra ${currentPelada.court}`;
        if (locStr) texto += `*${locStr}*\n\n`;
        else texto += `\n`;
    } else {
        texto += `\n`;
    }

    texto += `Valores:\nMensalidade: R$ ${currentPelada.monthlyFee || 0},00\n`;
    const plans = getAvulsoPlans(currentPelada);
    if (plans && plans.length > 0) {
       plans.forEach(plan => { 
           if (plan.name !== "Avulso" || plan.fee > 0) { 
               texto += `${plan.name}: R$ ${plan.fee},00\n`; 
           } 
       });
    }

    texto += `\n*- Pagar até a segunda pelada do mês.*\n\n`;

    if (currentPelada.paymentMethod) { texto += `Pix: ${currentPelada.paymentMethod}\n\n`; } 
    else { texto += `Pix: XXX.XXX.XXX.-XX\n\n`; }

    const max = currentPelada.maxPlayers ? Number(currentPelada.maxPlayers) : 18; 

    if (isVolley) {
        if (currentPelada.dropoutPenaltyActive && currentPelada.dropoutPenaltyHours && currentPelada.dropoutPenaltyFee) {
            texto += `⚠️ *Aviso:* Desistências com menos de ${currentPelada.dropoutPenaltyHours}h do jogo pagam multa de R$ ${currentPelada.dropoutPenaltyFee},00.\n\n`;
        }
        for (let i = 0; i < max; i++) {
            if (mensalistas[i]) { texto += `${i + 1}. *${mensalistas[i].name}*\n`; } 
            else { texto += `${i + 1}. \n`; }
        }
    } else {
        texto += `*Goleiros*\n`;
        if (currentPelada.gkPenaltyActive && currentPelada.gkPenaltyHours && currentPelada.gkPenaltyFee) {
            texto += `🧤 Desistências com menos de ${currentPelada.gkPenaltyHours}h pagam multa de R$ ${currentPelada.gkPenaltyFee},00.\n`;
        }
        const goleirosFiltrados = mensalistas.filter(p => p.isSpecial);
        const numGoleiros = 3;
        for (let i = 0; i < numGoleiros; i++) {
            if (goleirosFiltrados[i]) { texto += `${i + 1}- *${goleirosFiltrados[i].name}*\n`; } 
            else { texto += `${i + 1}- \n`; }
        }
        
        texto += `\n*Linha*\n`;
        if (currentPelada.dropoutPenaltyActive && currentPelada.dropoutPenaltyHours && currentPelada.dropoutPenaltyFee) {
            texto += `⚠️ Desistências com menos de ${currentPelada.dropoutPenaltyHours}h pagam multa de R$ ${currentPelada.dropoutPenaltyFee},00.\n`;
        }
        const linha = mensalistas.filter(p => !p.isSpecial);
        const numLinha = max - numGoleiros > 0 ? max - numGoleiros : 15;
        let countLinha = 1;
        
        for (let i = 0; i < linha.length; i++) {
             texto += `${countLinha}- *${linha[i].name}*\n`;
             countLinha++;
        }
        for (let i = countLinha; i <= numLinha; i++) {
             texto += `${i}- \n`;
        }
    }

    texto += `\nEspera \n1- \n2- \n3- \n4- \n5- \n`;

    // VERIFICADOR DE EVENTO EXTRA / CHURRASCO NO GERADOR DE TEXTO
    if (currentPelada.event && currentPelada.event.isActive) {
      texto += `\n--------------------------------------\n`;
      texto += `🍻 *EVENTO: ${currentPelada.event.name || 'Churrasco'}*\n`;
      if (currentPelada.event.date) texto += `📅 Data: ${currentPelada.event.date}\n`;
      texto += `💰 Valores: Mensalista R$ ${currentPelada.event.feeMen || 0} | Avulso R$ ${currentPelada.event.feeAv || 0}\n\n`;
      texto += `_Coloque seu nome abaixo se for participar:_\n1.\n2.\n3.\n4.\n5.\n`;
    }

    setCustomMsg(texto);
  };

  const gerarListaRenovacaoLocal = () => {
    const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    
    const gameDayNum = currentPelada.gameDay !== undefined ? currentPelada.gameDay : 3;
    const hoje = new Date();
    let diasAteJogo = gameDayNum - hoje.getDay();
    if (diasAteJogo <= 0) diasAteJogo += 7;
    const proximoJogo = new Date(hoje);
    proximoJogo.setDate(hoje.getDate() + diasAteJogo);
    
    const nomeMes = meses[proximoJogo.getMonth()];
    
    const mensalistas = peladaPlayers.filter(p => p.type === 'mensalista').sort((a,b) => String(a.name).localeCompare(String(b.name)));
    const isVolley = String(currentPelada?.sport || "futebol").trim().toLowerCase() === "volei";

    let texto = `\`\`\`Quem vai continuar/virar mensalista de ${nomeMes}?\`\`\`\n\n`;
    
    const max = currentPelada.maxPlayers ? Number(currentPelada.maxPlayers) : 18; 

    if (isVolley) {
        for (let i = 0; i < max; i++) {
            if (mensalistas[i]) {
                texto += `${i + 1}. *${mensalistas[i].name}*\n`;
            } else {
                texto += `${i + 1}. \n`;
            }
        }
    } else {
        const linha = mensalistas.filter(p => !p.isSpecial);
        const numLinha = max > 3 ? max - 3 : 15;
        
        for (let i = 0; i < numLinha; i++) {
             if (linha[i]) { texto += `${i + 1}- *${linha[i].name}*\n`; } 
             else { texto += `${i + 1}- \n`; }
        }
    }

    texto += `\n------------------------\nLista de espera pra mensalista \n1. \n2. \n3. \n \nQuem for continuar dá um 👍🏻, quem quiser virar coloca o nome e quem for sair tira o nome.`;
    setCustomMsg(texto);
  };

  const copiarTexto = () => {
    navigator.clipboard.writeText(customMsg);
    showAlert("Texto copiado para a área de transferência!");
  };

  const abrirWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(customMsg)}`, '_blank');
  };

  return (
    <div className="space-y-4 mt-2 animate-in fade-in duration-500 pb-10">
      
      {/* 1. SEÇÃO DO BOT DE WHATSAPP (AGORA COM QR CODE E HORÁRIOS) */}
      <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl shadow-sm mb-4">
        <h3 className="font-black text-[12px] uppercase italic text-slate-800 mb-3 flex items-center gap-1.5">
           🤖 Conexão Bot WhatsApp
        </h3>

        {botStatus === 'loading' && (
           <p className="text-xs text-slate-500 flex items-center justify-center gap-2 py-4">
              <Loader2 className="animate-spin text-indigo-500" size={18}/> Conectando com o servidor...
           </p>
        )}

        {botStatus === 'disconnected' && (
           <div className="text-center">
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-3 leading-relaxed">
                 Automatize os disparos! Vincule seu WhatsApp ao nosso servidor gerando um QR Code.
              </p>
              <button onClick={checkConnection} className="bg-slate-800 text-white text-[10px] font-black uppercase px-4 py-3 rounded-lg hover:bg-slate-700 w-full transition-all flex items-center justify-center gap-2">
                 <Zap size={14} className="text-yellow-400" /> Gerar QR Code para Vincular
              </button>
           </div>
        )}

        {botStatus === 'qr' && qrCode && (
           <div className="flex flex-col items-center animate-in zoom-in-95 duration-200">
              <img src={qrCode} alt="QR Code" className="w-48 h-48 border-4 border-white rounded-2xl shadow-lg mb-3" />
              <p className="text-[9px] font-black text-slate-500 text-center uppercase tracking-widest mb-3">
                 1. Abra o WhatsApp {'>'} Aparelhos Conectados<br/>2. Leia o QR Code e clique abaixo
              </p>
              <button onClick={checkConnection} className="bg-emerald-500 text-white text-[10px] font-black uppercase px-4 py-3 rounded-lg w-full flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all">
                 <CheckCircle2 size={14}/> Já li o QR Code
              </button>
           </div>
        )}

        {botStatus === 'connected' && (
           <div className="animate-in fade-in bg-white p-3 rounded-xl border border-emerald-100 shadow-sm">
              <p className="text-[10px] font-black text-emerald-600 flex items-center gap-1.5 mb-3">
                 <CheckCircle2 size={14}/> Bot Conectado e Pronto!
              </p>
              <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">Selecione o Grupo Destino (Para os disparos do Bot)</label>
              <div className="flex gap-2">
                 <select
                    className="flex-1 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[10px] font-bold outline-none text-slate-700"
                    value={currentPelada.whatsappJid || ""}
                    onChange={async (e) => {
                       await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { whatsappJid: e.target.value }, { merge: true });
                       showAlert("✅ Grupo de destino vinculado com sucesso!");
                    }}
                 >
                    <option value="">Selecione um Grupo...</option>
                    {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                 </select>
                 <button onClick={fetchGroupsList} disabled={isFetchingGroups} className="bg-slate-100 p-2.5 border border-slate-200 rounded-lg text-slate-500 hover:text-indigo-600 transition-colors">
                    <RotateCcw size={14} className={isFetchingGroups ? "animate-spin" : ""} />
                 </button>
              </div>
              <div className="flex justify-end mt-3">
                 <button onClick={disconnectBot} className="text-[8px] text-red-500 font-black uppercase tracking-widest hover:bg-red-50 px-2 py-1 rounded transition-colors">
                    Desconectar Sessão
                 </button>
              </div>
           </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm mb-4 animate-in fade-in">
         <h3 className="font-black text-[12px] uppercase italic text-slate-800 mb-3 flex items-center gap-1.5">
            ⏰ Horários de Disparo Automático
         </h3>
         <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-3 leading-relaxed">
            Configure quando o Bot deve enviar as listas sozinho para o grupo.
         </p>
         <div className="grid grid-cols-3 gap-2">
            <div>
               <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">Hora do Envio</label>
               <input type="time" className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors" value={currentPelada.botSendTime || "12:00"} onChange={async (e) => await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { botSendTime: e.target.value }, { merge: true })} />
            </div>
            <div>
               <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block" title="Dias antes do jogo">Antecedência (Semanal)</label>
               <select className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors" value={currentPelada.botDaysWeekly !== undefined ? currentPelada.botDaysWeekly : 2} onChange={async (e) => await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { botDaysWeekly: Number(e.target.value) }, { merge: true })}>
                  <option value={1}>1 Dia Antes</option>
                  <option value={2}>2 Dias Antes</option>
                  <option value={3}>3 Dias Antes</option>
               </select>
            </div>
            <div>
               <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block" title="Dias antes do jogo">Antecedência (Renovar)</label>
               <select className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors" value={currentPelada.botDaysRenewal !== undefined ? currentPelada.botDaysRenewal : 4} onChange={async (e) => await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { botDaysRenewal: Number(e.target.value) }, { merge: true })}>
                  <option value={3}>3 Dias Antes</option>
                  <option value={4}>4 Dias Antes</option>
                  <option value={5}>5 Dias Antes</option>
               </select>
            </div>
         </div>
      </div>

      {/* 2. SEÇÃO DO CHURRASCO / EVENTO EXTRA */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm mb-4">
        <div className="flex items-center justify-between mb-3">
           <h3 className="font-black text-[12px] uppercase italic text-slate-800">🍻 Evento Extra / Churras</h3>
           <label className="relative inline-flex items-center cursor-pointer">
             <input type="checkbox" className="sr-only peer" checked={currentPelada.event?.isActive || false} onChange={e => handleEventChange('isActive', e.target.checked)} />
             <div className={`w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all ${currentPelada.event?.isActive ? theme.bgSec : ''}`}></div>
           </label>
        </div>

        {currentPelada.event?.isActive && (
           <div className="grid grid-cols-2 gap-2 mt-2 animate-in slide-in-from-top-2 duration-300 border-t border-slate-100 pt-3">
              <div className="col-span-2 md:col-span-1">
                 <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">Nome do Evento</label>
                 <input type="text" placeholder="Ex: Churrasco de Natal" className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors" value={currentPelada.event?.name || ""} onChange={e => handleEventChange('name', e.target.value)} />
              </div>
              <div className="col-span-2 md:col-span-1">
                 <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">Data</label>
                 <input type="text" placeholder="Ex: 20/12" className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors" value={currentPelada.event?.date || ""} onChange={e => handleEventChange('date', e.target.value)} />
              </div>
              <div>
                 <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">Valor Mensalista (R$)</label>
                 <input type="number" placeholder="Ex: 30" className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors" value={currentPelada.event?.feeMen || ""} onChange={e => handleEventChange('feeMen', Number(e.target.value))} />
              </div>
              <div>
                 <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">Valor Avulso (R$)</label>
                 <input type="number" placeholder="Ex: 50" className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors" value={currentPelada.event?.feeAv || ""} onChange={e => handleEventChange('feeAv', Number(e.target.value))} />
              </div>
           </div>
        )}
      </div>

      {/* 3. GERADORES DE LISTA PADRÃO */}
      <div className="grid grid-cols-2 gap-2">
        <button onClick={gerarListaSemanalLocal} disabled={isSending} className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm hover:border-emerald-400 transition-all active:scale-95 disabled:opacity-50 text-left">
          <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center mb-2"><Calendar size={16}/></div>
          <h3 className="font-black text-slate-800 uppercase italic text-[10px] mb-0.5">Gerar Semanal</h3>
        </button>

        <button onClick={gerarListaRenovacaoLocal} disabled={isSending} className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm hover:border-blue-400 transition-all active:scale-95 disabled:opacity-50 text-left">
          <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-2"><Users size={16}/></div>
          <h3 className="font-black text-slate-800 uppercase italic text-[10px] mb-0.5">Gerar Renovação</h3>
        </button>

        <button onClick={handleSendDebtList} disabled={isSending} className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm hover:border-orange-400 transition-all active:scale-95 disabled:opacity-50 text-left col-span-2 flex items-center gap-3">
          <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center shrink-0"><DollarSign size={16}/></div>
          <div>
            <h3 className="font-black text-slate-800 uppercase italic text-[10px] mb-0.5">Listar Inadimplentes</h3>
          </div>
        </button>
      </div>

      {/* 4. PREVIEW E DISPARO */}
      <section className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mt-2">
         <h3 className={`font-black text-[11px] uppercase italic mb-2 flex items-center justify-between ${theme.textMain}`}>
            Texto da Mensagem
            {customMsg && (
              <button onClick={copiarTexto} className="text-slate-400 hover:text-indigo-500 bg-slate-50 p-1.5 rounded-lg border border-slate-100 transition-all">
                <Copy size={14}/>
              </button>
            )}
         </h3>
         
         <textarea 
            value={customMsg} 
            onChange={e => setCustomMsg(e.target.value)} 
            placeholder={"Os textos gerados aparecerão aqui. Você também pode digitar um aviso importante direto nessa caixa..."}
            className="w-full h-40 p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none font-medium text-slate-700 resize-none focus:border-indigo-400 transition-colors shadow-inner mb-3 text-[10px]"
         />
         
         <div className="flex gap-2">
            <button onClick={sendRequest} disabled={isSending || !customMsg || botStatus !== 'connected'} className={`flex-[2] py-3 text-white rounded-xl font-black uppercase italic text-[9px] shadow-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all disabled:opacity-50 ${theme.bgMain}`}>
               {isSending ? <Loader2 size={14} className="animate-spin"/> : <Zap size={14}/>} Disparar via Bot
            </button>
            <button onClick={abrirWhatsApp} disabled={!customMsg} className={`flex-1 py-3 bg-emerald-500 text-white rounded-xl font-black uppercase italic text-[9px] shadow-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all disabled:opacity-50 hover:bg-emerald-600`}>
               <Send size={14}/> App Pessoal
            </button>
         </div>
      </section>
    </div>
  );
};

const GroupManageScreen = ({ currentPelada, peladaPlayers, setView }) => {
  const [activeTab, setActiveTab] = useState("jogadores");
  const [isSportSettingsOpen, setIsSportSettingsOpen] = useState(false);
  const {
    user,
    showRatings,
    setShowRatings,
    showConfirm,
    showAlert,
    db,
    appId,
    theme,
    deleteGroup,
    isVolley,
  } = useContext(AppContext);

  const isOwner = currentPelada?.ownerId === user?.uid;
  const isAdmin = isOwner || (currentPelada?.admins || []).includes(user?.uid);
  const currentSport = String(currentPelada?.sport || "futebol");

  useEffect(() => {
    if (isOwner && !currentPelada.adminCode) {
      setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "peladas",
          currentPelada.id.toString()
        ),
        {
          adminCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
          admins: [currentPelada.ownerId],
        },
        { merge: true }
      );
    }
  }, [isOwner, currentPelada, db, appId]);

  useEffect(() => {
    if ((activeTab === "financeiro" || activeTab === "comunicacao") && !isAdmin) setActiveTab("jogadores");
  }, [isAdmin, activeTab]);

  const copyCode = (code) => {
    if (code) {
      navigator.clipboard.writeText(code);
      showAlert("Código copiado!");
    }
  };

  const navTabs = [
    { id: "jogadores", icon: Users },
    { id: "times", icon: Shuffle },
    { id: "financeiro", icon: DollarSign, reqAdmin: true },
    { id: "ranking", icon: Trophy },
    { id: "historico", icon: HistoryIcon },
    { id: "comunicacao", icon: MessageCircle, reqAdmin: true }
  ].filter((tab) => !tab.reqAdmin || isAdmin);

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      <header
        className={`text-white p-4 sticky top-0 z-20 shadow-md ${theme.bgMain} transition-all duration-500`}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => setView("pelada-list")}
            className="p-2 bg-white/10 rounded-lg active:scale-90 transition-all hover:bg-white/20"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="text-center">
            <div className="flex items-center gap-2 justify-center">
              <h1 className="text-sm font-black italic uppercase tracking-tighter">
                {String(currentPelada?.name || "Grupo")}
              </h1>
              {isAdmin && (
                <button
                  onClick={() => setIsSportSettingsOpen(true)}
                  className="p-1.5 bg-white/10 rounded-md hover:bg-white/20 transition-all active:scale-95"
                >
                  <Settings size={14} />
                </button>
              )}
            </div>
            <span
              className={`px-2 py-0.5 rounded text-[7px] font-black uppercase mt-0.5 tracking-widest italic inline-block ${theme.badge}`}
            >
              {currentSport}
            </span>
          </div>
          <div className="w-8"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-2 sm:p-4 animate-in fade-in duration-500">
        {activeTab === "jogadores" && (
          <PlayersTab
            currentPelada={currentPelada}
            peladaPlayers={peladaPlayers}
          />
        )}
        {activeTab === "times" && (
          <TeamsTab
            currentPelada={currentPelada}
            peladaPlayers={peladaPlayers}
            setActiveTab={setActiveTab}
          />
        )}
        {activeTab === "financeiro" && isAdmin && (
          <FinanceTab
            currentPelada={currentPelada}
            peladaPlayers={peladaPlayers}
          />
        )}
        {activeTab === "comunicacao" && isAdmin && (
          <CommunicationTab
            currentPelada={currentPelada}
            peladaPlayers={peladaPlayers}
          />
        )}
        {(activeTab === "ranking" || activeTab === "historico") && (
          <RankingAndHistoryTabs
            currentPelada={currentPelada}
            peladaPlayers={peladaPlayers}
            activeTab={activeTab}
          />
        )}
      </main>

      {isSportSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-3 animate-in zoom-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black italic uppercase tracking-widest text-slate-800 text-sm">
                Definições
              </h3>
              <button
                onClick={() => setIsSportSettingsOpen(false)}
                className="p-1.5 bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl text-center mb-4 shadow-inner border border-slate-100">
              <p className="text-[9px] font-black uppercase mb-1.5 text-slate-400 tracking-widest">
                Código Público (S/ Finanças)
              </p>
              <div className="bg-white p-3 rounded-xl flex justify-between items-center shadow-sm">
                <span
                  className={`font-black text-lg tracking-[0.2em] ${theme.textMain}`}
                >
                  {String(currentPelada?.inviteCode || "")}
                </span>
                <button
                  onClick={() => copyCode(currentPelada?.inviteCode)}
                  className={`p-2 rounded-lg transition-colors ${theme.bgLight} ${theme.textSec} hover:bg-slate-100 active:scale-90`}
                >
                  <Copy size={16} />
                </button>
              </div>

              {isAdmin && (
                <>
                  <p className="text-[9px] font-black uppercase mb-1.5 text-slate-400 tracking-widest mt-3 flex items-center justify-center gap-1">
                    <Lock size={10} /> Código Admin (Total)
                  </p>
                  <div className="bg-indigo-50 p-3 rounded-xl flex justify-between items-center shadow-sm border border-indigo-100">
                    <span
                      className={`font-black text-lg tracking-[0.2em] text-indigo-700`}
                    >
                      {String(currentPelada?.adminCode || "GERANDO...")}
                    </span>
                    <button
                      onClick={() => copyCode(currentPelada?.adminCode)}
                      className={`p-2 rounded-lg transition-colors bg-white text-indigo-600 hover:bg-slate-100 active:scale-90`}
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl mb-3 shadow-sm border border-slate-100">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">
                Ver Estrelas
              </span>
              <button
                onClick={() => setShowRatings(!showRatings)}
                className={`w-10 h-6 rounded-full relative transition-all shadow-inner ${
                  showRatings ? theme.bgSec : "bg-slate-300"
                }`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${
                    showRatings ? "left-5" : "left-1"
                  }`}
                ></div>
              </button>
            </div>

            <div className="mb-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <p className="text-[9px] font-black text-slate-500 uppercase mb-2 text-center tracking-widest italic">
                Formato do Grupo
              </p>
              <div className="flex gap-1.5 p-1 bg-slate-200 rounded-lg shadow-inner">
                {[
                  { id: "balanced", label: "⚖️ Sorteio" },
                  { id: "random", label: "🎲 Aleatório" },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={async () => {
                      await setDoc(
                        doc(
                          db,
                          "artifacts",
                          appId,
                          "public",
                          "data",
                          "peladas",
                          currentPelada.id.toString()
                        ),
                        { drawMode: s.id },
                        { merge: true }
                      );
                    }}
                    className={`flex-1 py-2 rounded-md font-black text-[9px] uppercase transition-all ${
                      (currentPelada.drawMode || "balanced") === s.id
                        ? "bg-white shadow-sm text-indigo-700 scale-[1.02]"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {isAdmin && (
              <>
                <div className="mb-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <label className="text-[9px] font-black text-slate-500 uppercase mb-1.5 block tracking-widest italic flex items-center gap-1">
                    <Calendar size={10} /> Dia da Pelada (Gerador)
                  </label>
                  <select
                    value={currentPelada?.gameDay !== undefined ? currentPelada.gameDay : 3}
                    onChange={async (e) => {
                      await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { gameDay: Number(e.target.value) }, { merge: true });
                      showAlert("Dia do jogo atualizado!");
                    }}
                    className="w-full p-2.5 rounded-lg bg-white border border-slate-200 outline-none font-bold text-slate-700 shadow-sm focus:border-indigo-400 transition-colors text-[10px] uppercase cursor-pointer"
                  >
                    <option value={0}>Domingo</option>
                    <option value={1}>Segunda-feira</option>
                    <option value={2}>Terça-feira</option>
                    <option value={3}>Quarta-feira</option>
                    <option value={4}>Quinta-feira</option>
                    <option value={5}>Sexta-feira</option>
                    <option value={6}>Sábado</option>
                  </select>

                  <div className="mt-3">
                     <label className="text-[9px] font-black text-slate-500 uppercase mb-1.5 block tracking-widest italic flex items-center gap-1">
                       <Users size={10} /> Total de Vagas
                     </label>
                     <input
                       type="number"
                       placeholder="18"
                       className="w-full p-2.5 rounded-lg bg-white border border-slate-200 outline-none font-bold text-slate-700 shadow-sm focus:border-indigo-400 transition-colors text-[10px]"
                       defaultValue={currentPelada?.maxPlayers || 18}
                       onBlur={async (e) => {
                         const val = Number(e.target.value);
                         if(val !== (currentPelada?.maxPlayers || 18)) {
                           await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { maxPlayers: val }, { merge: true });
                           showAlert("Total de vagas atualizado!");
                         }
                       }}
                     />
                  </div>

                  <label className="text-[9px] font-black text-slate-500 uppercase mb-1.5 block tracking-widest italic flex items-center gap-1 mt-3">
                    Endereço / Local
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Arena XP - Rua 10"
                    className="w-full p-2.5 rounded-lg bg-white border border-slate-200 outline-none font-bold text-slate-700 shadow-sm focus:border-indigo-400 transition-colors text-[10px] mb-3"
                    defaultValue={currentPelada?.location || ""}
                    onBlur={async (e) => {
                      if(e.target.value !== (currentPelada?.location || "")) {
                        await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { location: e.target.value }, { merge: true });
                        showAlert("Local atualizado!");
                      }
                    }}
                  />

                  <label className="text-[9px] font-black text-slate-500 uppercase mb-1.5 block tracking-widest italic flex items-center gap-1 mt-3">
                    Número da Quadra / Campo
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Quadra 7"
                    className="w-full p-2.5 rounded-lg bg-white border border-slate-200 outline-none font-bold text-slate-700 shadow-sm focus:border-indigo-400 transition-colors text-[10px] mb-3"
                    defaultValue={currentPelada?.court || ""}
                    onBlur={async (e) => {
                      if(e.target.value !== (currentPelada?.court || "")) {
                        await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { court: e.target.value }, { merge: true });
                        showAlert("Quadra atualizada!");
                      }
                    }}
                  />

                  <label className="text-[9px] font-black text-slate-500 uppercase mb-1.5 block tracking-widest italic flex items-center gap-1 mt-3">
                    <DollarSign size={10} /> Chave PIX / Pagamento
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: PIX 123 (Nome)"
                    className="w-full p-2.5 rounded-lg bg-white border border-slate-200 outline-none font-bold text-slate-700 shadow-sm focus:border-indigo-400 transition-colors text-[10px]"
                    defaultValue={currentPelada?.paymentMethod || ""}
                    onBlur={async (e) => {
                      if(e.target.value !== currentPelada?.paymentMethod) {
                        await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { paymentMethod: e.target.value }, { merge: true });
                        showAlert("Método de pagamento atualizado com sucesso!");
                      }
                    }}
                  />
                  <p className="text-[7.5px] text-slate-400 uppercase mt-1.5 font-bold">Aparecerá automaticamente nas listas.</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-3">
                   <p className="text-[9px] font-black text-slate-500 uppercase mb-2 text-center">Horário da Pelada</p>
                   <div className="grid grid-cols-2 gap-2">
                      <div>
                         <label className="text-[8px] font-bold text-slate-500 block mb-1">Início</label>
                         <input type="time" className="w-full p-2.5 rounded-lg bg-white border outline-none font-bold text-xs" value={currentPelada.startTime || ""} onChange={async (e) => await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { startTime: e.target.value }, { merge: true })} />
                      </div>
                      <div>
                         <label className="text-[8px] font-bold text-slate-500 block mb-1">Fim</label>
                         <input type="time" className="w-full p-2.5 rounded-lg bg-white border outline-none font-bold text-xs" value={currentPelada.endTime || ""} onChange={async (e) => await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { endTime: e.target.value }, { merge: true })} />
                      </div>
                   </div>
                </div>

                <div className="mb-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                   <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2">
                      <h3 className="font-black text-[10px] uppercase italic text-slate-800">{isVolley ? "Multa por Desistência" : "Multa - Linha"}</h3>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={currentPelada.dropoutPenaltyActive || false} onChange={async (e) => await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { dropoutPenaltyActive: e.target.checked }, { merge: true })} />
                        <div className={`w-8 h-4 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all ${currentPelada.dropoutPenaltyActive ? theme.bgSec : ''}`}></div>
                      </label>
                   </div>
                   {currentPelada.dropoutPenaltyActive && (
                      <div className="grid grid-cols-2 gap-2 mb-3 animate-in fade-in">
                         <div>
                            <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">Faltando menos de (Horas):</label>
                            <input type="number" placeholder="Ex: 12" className="w-full p-2.5 rounded-lg bg-white border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors" value={currentPelada.dropoutPenaltyHours || ""} onChange={async (e) => await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { dropoutPenaltyHours: Number(e.target.value) }, { merge: true })} />
                         </div>
                         <div>
                            <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">Valor da Multa R$</label>
                            <input type="number" placeholder="Ex: 20" className="w-full p-2.5 rounded-lg bg-white border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors" value={currentPelada.dropoutPenaltyFee || ""} onChange={async (e) => await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { dropoutPenaltyFee: Number(e.target.value) }, { merge: true })} />
                         </div>
                      </div>
                   )}

                   {!isVolley && (
                      <>
                         <div className="flex items-center justify-between mb-3 border-b border-t border-slate-200 pt-3 pb-2 mt-2">
                            <h3 className="font-black text-[10px] uppercase italic text-slate-800">Multa - Goleiros</h3>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input type="checkbox" className="sr-only peer" checked={currentPelada.gkPenaltyActive || false} onChange={async (e) => await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { gkPenaltyActive: e.target.checked }, { merge: true })} />
                              <div className={`w-8 h-4 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all ${currentPelada.gkPenaltyActive ? theme.bgSec : ''}`}></div>
                            </label>
                         </div>
                         {currentPelada.gkPenaltyActive && (
                            <div className="grid grid-cols-2 gap-2 animate-in fade-in">
                               <div>
                                  <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">Faltando menos de (Horas):</label>
                                  <input type="number" placeholder="Ex: 12" className="w-full p-2.5 rounded-lg bg-white border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors" value={currentPelada.gkPenaltyHours || ""} onChange={async (e) => await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { gkPenaltyHours: Number(e.target.value) }, { merge: true })} />
                               </div>
                               <div>
                                  <label className="text-[8px] font-black uppercase text-slate-500 mb-1 block">Valor da Multa R$</label>
                                  <input type="number" placeholder="Ex: 50" className="w-full p-2.5 rounded-lg bg-white border border-slate-200 font-bold text-xs outline-none focus:border-indigo-400 transition-colors" value={currentPelada.gkPenaltyFee || ""} onChange={async (e) => await setDoc(doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()), { gkPenaltyFee: Number(e.target.value) }, { merge: true })} />
                               </div>
                            </div>
                         )}
                      </>
                   )}
                </div>

                <div className="mb-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-[9px] font-black text-slate-500 uppercase mb-2 text-center tracking-widest italic">
                    Modo Desportivo
                  </p>
                  <div className="flex gap-1.5 p-1 bg-slate-200 rounded-lg shadow-inner">
                    {["futebol", "volei"].map((s) => (
                      <button
                        key={s}
                        onClick={async () => {
                          await setDoc(
                            doc(
                              db,
                              "artifacts",
                              appId,
                              "public",
                              "data",
                              "peladas",
                              currentPelada.id.toString()
                            ),
                            { sport: s },
                            { merge: true }
                          );
                          showAlert(`Modo ${s.toUpperCase()} Ativado!`);
                        }}
                        className={`flex-1 py-2 rounded-md font-black text-[9px] uppercase transition-all ${
                          currentSport === s
                            ? "bg-white shadow-sm text-indigo-600 scale-[1.02]"
                            : "text-slate-500"
                        }`}
                      >
                        {s === "futebol" ? "⚽ Fut" : "🏐 Vôlei"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-3 border-t border-slate-100 pt-3">
                  <p className="text-[9px] font-black text-slate-400 uppercase mb-2 px-1 tracking-widest italic flex items-center gap-1">
                    <Lock size={10} /> Segurança e Acessos
                  </p>
                  <div className="space-y-1.5">
                    <button
                      onClick={() =>
                        showConfirm(
                          "Gerar novos códigos? Os antigos deixarão de funcionar para novos acessos.",
                          async () => {
                            await setDoc(
                              doc(
                                db,
                                "artifacts",
                                appId,
                                "public",
                                "data",
                                "peladas",
                                currentPelada.id.toString()
                              ),
                              {
                                inviteCode: Math.random()
                                  .toString(36)
                                  .substring(2, 8)
                                  .toUpperCase(),
                                adminCode: Math.random()
                                  .toString(36)
                                  .substring(2, 8)
                                  .toUpperCase(),
                              },
                              { merge: true }
                            );
                            showAlert("Novos códigos gerados com sucesso!");
                          }
                        )
                      }
                      className="w-full py-2.5 bg-slate-100 text-slate-600 rounded-lg font-black text-[9px] uppercase transition-all hover:bg-slate-200"
                    >
                      🔄 Gerar Novos Códigos
                    </button>

                    <button
                      onClick={() =>
                        showConfirm(
                          "⚠️ ZERAR CAIXA E DÍVIDAS: Isso vai apagar TODO o extrato, despesas, saldo atual e vai ZERAR as dívidas de todos os jogadores. Confirmar?",
                          async () => {
                            const prs = peladaPlayers.map((p) =>
                              setDoc(
                                doc(db, "artifacts", appId, "public", "data", "players", p.id.toString()),
                                { debt: 0, debtDetails: [], paid: true },
                                { merge: true }
                              )
                            );
                            prs.push(
                              setDoc(
                                doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()),
                                { expenses: [], paymentLog: [], currentCash: 0 },
                                { merge: true }
                              )
                            );
                            await Promise.all(prs);
                            showAlert("Histórico financeiro e dívidas zerados com sucesso!");
                          }
                        )
                      }
                      className="w-full py-2.5 bg-orange-100 text-orange-700 rounded-lg font-black text-[9px] uppercase transition-all hover:bg-orange-200 border border-orange-200"
                    >
                      🔄 Zerar Financeiro (Caixa e Dívidas)
                    </button>

                    <button
                      onClick={() =>
                        showConfirm(
                          "⚠️ APAGAR HISTÓRICO: Isso vai apagar todas as sessões passadas e zerar as vitórias/partidas de todos os jogadores (Ranking). O financeiro NÃO será afetado. Confirmar?",
                          async () => {
                            const prs = peladaPlayers.map((p) =>
                              setDoc(
                                doc(db, "artifacts", appId, "public", "data", "players", p.id.toString()),
                                { wins: 0, matches: 0 },
                                { merge: true }
                              )
                            );
                            prs.push(
                              setDoc(
                                doc(db, "artifacts", appId, "public", "data", "peladas", currentPelada.id.toString()),
                                { history: [] },
                                { merge: true }
                              )
                            );
                            await Promise.all(prs);
                            showAlert("Histórico de partidas e ranking zerados com sucesso!");
                          }
                        )
                      }
                      className="w-full py-2.5 bg-red-50 text-red-600 rounded-lg font-black text-[9px] uppercase transition-all hover:bg-red-100 border border-red-200"
                    >
                      🗑️ Apagar Histórico de Partidas
                    </button>

                    <button
                      onClick={() =>
                        showConfirm(
                          "Isso vai expulsar TODOS os usuários do aplicativo (exceto você). Eles precisarão do novo código para voltar. Confirmar?",
                          async () => {
                            await setDoc(
                              doc(
                                db,
                                "artifacts",
                                appId,
                                "public",
                                "data",
                                "peladas",
                                currentPelada.id.toString()
                              ),
                              {
                                members: [currentPelada.ownerId],
                                admins: [currentPelada.ownerId],
                              },
                              { merge: true }
                            );
                            showAlert("Todos os acessos foram revogados.");
                          }
                        )
                      }
                      className="w-full py-2.5 bg-red-100 text-red-700 rounded-lg font-black text-[9px] uppercase transition-all hover:bg-red-200"
                    >
                      🚫 Revogar Acesso de Todos
                    </button>

                    <button
                      onClick={() => deleteGroup(currentPelada.id)}
                      className="w-full py-2.5 bg-red-600 text-white rounded-lg font-black text-[9px] uppercase transition-all hover:bg-red-700 mt-2"
                    >
                      🗑️ Excluir Grupo
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              onClick={() => setIsSportSettingsOpen(false)}
              className={`w-full py-3 mt-3 rounded-xl text-white font-black uppercase text-[10px] shadow-md active:scale-95 transition-transform ${theme.bgMain}`}
            >
              Fechar Menu
            </button>
          </div>
        </div>
      )}

      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md border border-slate-200 p-1.5 flex justify-around items-center shadow-lg z-[20] rounded-full w-[94%] max-w-sm">
        {navTabs.map((tab) => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-2.5 rounded-full transition-all duration-300 ${
                activeTab === tab.id
                  ? `${theme.bgMain} text-white shadow-md scale-110 -translate-y-0.5`
                  : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
              }`}
            >
              <IconComponent size={18} />
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState(null),
    [loadingAuth, setLoadingAuth] = useState(true),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [authError, setAuthError] = useState("");
  const [allPeladas, setAllPeladas] = useState([]),
    [players, setPlayers] = useState([]),
    [view, setView] = useState("pelada-list"),
    [selectedPeladaId, setSelectedPeladaId] = useState(null),
    [inviteCodeInput, setInviteCodeInput] = useState("");
  const [showRatings, setShowRatings] = useState(false),
    [alertModal, setAlertModal] = useState({ isOpen: false, message: "" }),
    [confirmModal, setConfirmModal] = useState({
      isOpen: false,
      message: "",
      onConfirm: null,
    }),
    [isNewPeladaModalOpen, setIsNewPeladaModalOpen] = useState(false);

  const [newPeladaData, setNewPeladaData] = useState({
    name: "",
    monthlyFee: "50",
    currentCash: "0",
    sport: "futebol",
    drawMode: "balanced",
    gameDay: 3, 
    paymentMethod: "",
    location: "",
    court: "",
    startTime: "20:00",
    endTime: "22:00",
    maxPlayers: 18,
  });
  const [newPeladaAvulsos, setNewPeladaAvulsos] = useState([
    { id: "avulso1", name: "Avulso", fee: "20" },
  ]);
  const [useTwoAvulsos, setUseTwoAvulsos] = useState(false);

  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const peladas = useMemo(
    () => allPeladas.filter((p) => (p.members || []).includes(user?.uid)),
    [allPeladas, user]
  );
  const currentPelada = peladas.find((p) => p.id === selectedPeladaId);
  const peladaPlayers = useMemo(
    () => players.filter((p) => p.peladaId === selectedPeladaId),
    [players, selectedPeladaId]
  );

  const theme = useMemo(() => {
    return getSafeTheme(currentPelada?.sport);
  }, [currentPelada?.sport]);

  const isAdminGlobal =
    currentPelada?.ownerId === user?.uid ||
    (currentPelada?.admins || []).includes(user?.uid);

  useEffect(() => {
    const u = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoadingAuth(false);
    });
    if (typeof __initial_auth_token !== "undefined" && __initial_auth_token)
      signInWithCustomToken(auth, __initial_auth_token).catch(() => {});
    return () => u();
  }, []);

  useEffect(() => {
    if (!user) return;
    const pld = onSnapshot(
      collection(db, "artifacts", appId, "public", "data", "peladas"),
      (s) => setAllPeladas(s.docs.map((d) => d.data())),
      (err) => console.error(err)
    );
    const ply = onSnapshot(
      collection(db, "artifacts", appId, "public", "data", "players"),
      (s) => setPlayers(s.docs.map((d) => d.data())),
      (err) => console.error(err)
    );
    return () => {
      pld();
      ply();
    };
  }, [user, appId, db]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");

    if (isRegisterMode) {
      try {
        await createUserWithEmailAndPassword(auth, email, password);
      } catch (error) {
        if (error.code === "auth/email-already-in-use")
          setAuthError(
            "Este e-mail já tem conta! Clique em 'Já tenho conta' abaixo."
          );
        else if (error.code === "auth/weak-password")
          setAuthError("Senha muito fraca (mínimo de 6 letras).");
        else if (error.code === "auth/invalid-email")
          setAuthError("E-mail com formato inválido.");
        else setAuthError("Erro! Tente novamente.");
      }
    } else {
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch {
        setAuthError("E-mail ou senha incorretos.");
      }
    }
  };

  const handleJoinGroup = async () => {
    const code = inviteCodeInput.trim().toUpperCase();
    const t = allPeladas.find(
      (p) => String(p.inviteCode) === code || String(p.adminCode) === code
    );

    if (t) {
      let isJoiningAsAdmin = code === String(t.adminCode);
      let updatedMembers = t.members || [];
      let updatedAdmins = t.admins || [t.ownerId];

      if (!updatedMembers.includes(user.uid)) updatedMembers.push(user.uid);
      if (isJoiningAsAdmin && !updatedAdmins.includes(user.uid))
        updatedAdmins.push(user.uid);

      await setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "peladas",
          t.id.toString()
        ),
        { ...t, members: updatedMembers, admins: updatedAdmins }
      );
      setSelectedPeladaId(t.id);
      setView("manage");
      setInviteCodeInput("");
    } else {
      setAlertModal({ isOpen: true, message: "Código não encontrado!" });
    }
  };

  const deleteGroup = async (peladaId) => {
    setConfirmModal({
      isOpen: true,
      message:
        "TEM CERTEZA ABSOLUTA? Isso apagará o grupo e o histórico permanentemente. Esta ação não pode ser desfeita.",
      onConfirm: async () => {
        try {
          await deleteDoc(
            doc(
              db,
              "artifacts",
              appId,
              "public",
              "data",
              "peladas",
              peladaId.toString()
            )
          );
          setView("pelada-list");
          setAlertModal({
            isOpen: true,
            message: "Grupo excluído com sucesso.",
          });
        } catch (error) {
          setAlertModal({ isOpen: true, message: "Erro ao excluir grupo." });
        }
      },
    });
  };

  if (loadingAuth)
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <Loader2 size={48} className="animate-spin text-yellow-400 mb-4" />
        <h1 className="text-xl font-black italic uppercase tracking-widest">
          Carregando...
        </h1>
      </div>
    );

  if (!user)
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-[2rem] shadow-xl p-6 border-t-8 border-indigo-600 text-center animate-in zoom-in-95 duration-500">
          <Trophy
            size={48}
            className="text-yellow-400 mx-auto mb-3 drop-shadow-md"
          />
          <h1 className="text-2xl font-black uppercase italic mb-6 tracking-tighter text-slate-800 text-center">
            Gestor Pelada
          </h1>
          {authError && (
            <p className="text-red-500 text-[10px] font-bold mb-4 bg-red-50 p-2.5 rounded-xl border border-red-100">
              {authError}
            </p>
          )}

          <form onSubmit={handleAuth} className="space-y-3">
            <input
              type="email"
              required
              className="w-full p-3 rounded-xl bg-slate-50 outline-none font-bold text-sm text-slate-800 border-2 border-slate-100 focus:border-indigo-400 transition-all shadow-inner"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail"
            />
            <input
              type="password"
              required
              className="w-full p-3 rounded-xl bg-slate-50 outline-none font-bold text-sm text-slate-800 border-2 border-slate-100 focus:border-indigo-400 transition-all shadow-inner"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha"
            />

            <button className="w-full py-4 mt-2 bg-indigo-600 text-white rounded-xl font-black uppercase text-xs italic shadow-md active:scale-95 transition-all hover:bg-indigo-700">
              {isRegisterMode ? "Criar Minha Conta" : "Entrar no App"}
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-3">
            <button
              onClick={() => {
                setIsRegisterMode(!isRegisterMode);
                setAuthError("");
              }}
              className="text-[9px] font-black text-slate-500 uppercase tracking-widest hover:text-indigo-600 transition-colors"
            >
              {isRegisterMode
                ? "Já tenho conta (Fazer Login)"
                : "Novo aqui? Criar uma conta"}
            </button>
            {!isRegisterMode && (
              <button
                onClick={() => {
                  if (!email)
                    return setAuthError("Insira o e-mail acima primeiro.");
                  sendPasswordResetEmail(auth, email);
                  setAlertModal({
                    isOpen: true,
                    message: "Link de recuperação enviado!",
                  });
                }}
                className="text-[9px] font-bold text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-colors"
              >
                Esqueci-me da senha
              </button>
            )}
          </div>
        </div>
      </div>
    );

  return (
    <ErrorBoundary>
      <AppContext.Provider
        value={{
          user,
          db,
          appId,
          isAdmin: isAdminGlobal,
          deleteGroup,
          showAlert: (m) => setAlertModal({ isOpen: true, message: String(m) }),
          showConfirm: (m, c) =>
            setConfirmModal({ isOpen: true, message: String(m), onConfirm: c }),
          showRatings,
          setShowRatings,
          theme,
          isVolley: String(currentPelada?.sport || "futebol").trim().toLowerCase() === "volei",
        }}
      >
          {alertModal.isOpen && (
            <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-sm">
              <div className="bg-white w-full max-w-sm rounded-[2rem] p-6 text-center shadow-2xl animate-in zoom-in duration-200">
                <h2
                  className={`text-lg font-black uppercase mb-3 italic ${theme.textMain}`}
                >
                  Aviso
                </h2>
                <p className="mb-6 font-medium text-slate-600 text-sm">
                  {alertModal.message}
                </p>
                <button
                  onClick={() => setAlertModal({ isOpen: false, message: "" })}
                  className={`w-full py-3.5 text-white rounded-xl font-black uppercase text-xs shadow-sm ${theme.bgSec}`}
                >
                  Entendido
                </button>
              </div>
            </div>
          )}
          {confirmModal.isOpen && (
            <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-sm">
              <div className="bg-white w-full max-w-sm rounded-[2rem] p-6 text-center shadow-2xl animate-in zoom-in duration-200">
                <AlertTriangle
                  className="mx-auto text-orange-500 mb-3 animate-pulse"
                  size={40}
                />
                <h2 className="font-black uppercase mb-3 italic text-slate-800 text-lg">
                  Confirmar?
                </h2>
                <p className="mb-6 font-medium text-slate-600 text-xs leading-relaxed">
                  {confirmModal.message}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() =>
                      setConfirmModal({
                        isOpen: false,
                        message: "",
                        onConfirm: null,
                      })
                    }
                    className="flex-1 py-3.5 bg-slate-100 rounded-xl font-black text-slate-500 uppercase text-[10px] hover:bg-slate-200 transition-colors"
                  >
                    Não
                  </button>
                  <button
                    onClick={() => {
                      confirmModal.onConfirm();
                      setConfirmModal({
                        isOpen: false,
                        message: "",
                        onConfirm: null,
                      });
                    }}
                    className={`flex-1 py-3.5 text-white rounded-xl font-black uppercase text-[10px] shadow-sm ${theme.bgSec}`}
                  >
                    Sim, Confirmar
                  </button>
                </div>
              </div>
            </div>
          )}

          {isNewPeladaModalOpen && (
            <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/80 p-3 backdrop-blur-sm">
              <div className="bg-white w-full max-w-sm rounded-[2rem] p-6 shadow-2xl animate-in slide-in-from-bottom-10 duration-300 max-h-[95vh] overflow-y-auto">
                <h2 className="font-black italic uppercase mb-5 text-slate-800 text-xl text-center">
                  Novo Grupo
                </h2>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Nome do Grupo"
                    className="w-full p-3.5 rounded-xl bg-slate-50 outline-none font-bold text-sm text-slate-800 border-2 border-slate-100 focus:border-indigo-400 transition-all shadow-inner"
                    value={newPeladaData.name}
                    onChange={(e) =>
                      setNewPeladaData({ ...newPeladaData, name: e.target.value })
                    }
                  />

                  <div className="mb-1.5">
                    <label className="text-[8px] font-black uppercase text-slate-500 block mb-1.5 px-1 tracking-widest">
                      Dia da Pelada
                    </label>
                    <select
                      value={newPeladaData.gameDay}
                      onChange={(e) => setNewPeladaData({ ...newPeladaData, gameDay: Number(e.target.value) })}
                      className="w-full p-3.5 rounded-xl bg-slate-50 outline-none font-bold text-slate-600 border-2 border-slate-100 focus:border-indigo-400 transition-all shadow-inner uppercase text-[10px] cursor-pointer"
                    >
                      <option value={0}>Domingo</option>
                      <option value={1}>Segunda-feira</option>
                      <option value={2}>Terça-feira</option>
                      <option value={3}>Quarta-feira</option>
                      <option value={4}>Quinta-feira</option>
                      <option value={5}>Sexta-feira</option>
                      <option value={6}>Sábado</option>
                    </select>
                  </div>

                  <div className="mb-1.5">
                    <label className="text-[8px] font-black uppercase text-slate-500 block mb-1.5 px-1 tracking-widest">
                      Total Vagas
                    </label>
                    <input
                      type="number"
                      placeholder="Ex: 18"
                      className="w-full p-3.5 rounded-xl bg-slate-50 outline-none font-bold text-sm text-slate-800 border-2 border-slate-100 focus:border-indigo-400 transition-all shadow-inner"
                      value={newPeladaData.maxPlayers}
                      onChange={(e) =>
                        setNewPeladaData({ ...newPeladaData, maxPlayers: Number(e.target.value) })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-1.5">
                     <div>
                        <label className="text-[8px] font-black uppercase text-slate-500 block mb-1.5 px-1 tracking-widest">Início</label>
                        <input type="time" className="w-full p-3.5 rounded-xl bg-slate-50 outline-none font-bold text-sm text-slate-800 border-2 border-slate-100 focus:border-indigo-400 transition-all shadow-inner" value={newPeladaData.startTime} onChange={e => setNewPeladaData({...newPeladaData, startTime: e.target.value})} />
                     </div>
                     <div>
                        <label className="text-[8px] font-black uppercase text-slate-500 block mb-1.5 px-1 tracking-widest">Fim</label>
                        <input type="time" className="w-full p-3.5 rounded-xl bg-slate-50 outline-none font-bold text-sm text-slate-800 border-2 border-slate-100 focus:border-indigo-400 transition-all shadow-inner" value={newPeladaData.endTime} onChange={e => setNewPeladaData({...newPeladaData, endTime: e.target.value})} />
                     </div>
                  </div>

                  <div className="mb-1.5">
                    <label className="text-[8px] font-black uppercase text-slate-500 block mb-1.5 px-1 tracking-widest">
                      Endereço / Local (Opcional)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Arena XP - Rua 10"
                      className="w-full p-3.5 rounded-xl bg-slate-50 outline-none font-bold text-sm text-slate-800 border-2 border-slate-100 focus:border-indigo-400 transition-all shadow-inner"
                      value={newPeladaData.location}
                      onChange={(e) =>
                        setNewPeladaData({ ...newPeladaData, location: e.target.value })
                      }
                    />
                  </div>

                  <div className="mb-1.5">
                    <label className="text-[8px] font-black uppercase text-slate-500 block mb-1.5 px-1 tracking-widest">
                      Quadra / Campo (Opcional)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Quadra 7"
                      className="w-full p-3.5 rounded-xl bg-slate-50 outline-none font-bold text-sm text-slate-800 border-2 border-slate-100 focus:border-indigo-400 transition-all shadow-inner"
                      value={newPeladaData.court}
                      onChange={(e) =>
                        setNewPeladaData({ ...newPeladaData, court: e.target.value })
                      }
                    />
                  </div>

                  <div className="mb-1.5">
                    <label className="text-[8px] font-black uppercase text-slate-500 block mb-1.5 px-1 tracking-widest">
                      Chave PIX / Forma de Pagamento
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: PIX 123.456.789-00 (João)"
                      className="w-full p-3.5 rounded-xl bg-slate-50 outline-none font-bold text-sm text-slate-800 border-2 border-slate-100 focus:border-indigo-400 transition-all shadow-inner"
                      value={newPeladaData.paymentMethod}
                      onChange={(e) =>
                        setNewPeladaData({ ...newPeladaData, paymentMethod: e.target.value })
                      }
                    />
                  </div>

                  <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl shadow-inner">
                    {["futebol", "volei"].map((s) => (
                      <button
                        key={s}
                        onClick={() =>
                          setNewPeladaData({ ...newPeladaData, sport: s })
                        }
                        className={`flex-1 py-2.5 rounded-lg font-black uppercase text-[9px] transition-all ${
                          newPeladaData.sport === s
                            ? "bg-white shadow-sm text-indigo-600 scale-[1.02]"
                            : "text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        {s === "futebol" ? "⚽ Futebol" : "🏐 Vôlei"}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl shadow-inner">
                    {[
                      { id: "balanced", label: "⚖️ Sorteio" },
                      { id: "random", label: "🎲 Aleatório" },
                    ].map((m) => (
                      <button
                        key={m.id}
                        onClick={() =>
                          setNewPeladaData({ ...newPeladaData, drawMode: m.id })
                        }
                        className={`flex-1 py-2.5 rounded-lg font-black uppercase text-[9px] transition-all ${
                          newPeladaData.drawMode === m.id
                            ? "bg-white shadow-sm text-indigo-600 scale-[1.02]"
                            : "text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="mb-3">
                      <label className="text-[8px] font-black uppercase text-slate-500 block mb-1.5 tracking-widest">
                        Mensalidade Padrão (R$)
                      </label>
                      <input
                        type="number"
                        placeholder="Ex: 50"
                        value={newPeladaData.monthlyFee}
                        onChange={(e) =>
                          setNewPeladaData({
                            ...newPeladaData,
                            monthlyFee: e.target.value,
                          })
                        }
                        className="w-full p-2.5 rounded-xl bg-white outline-none font-bold text-xs shadow-sm border border-slate-200 focus:border-indigo-300 transition-colors"
                      />
                    </div>

                    <div className="space-y-2.5 border-t border-slate-200 pt-3">
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="text-[8px] font-black uppercase text-slate-500 block tracking-widest">
                          Tipos de Avulsos / Diárias
                        </label>
                        <button
                          onClick={() => setUseTwoAvulsos(!useTwoAvulsos)}
                          className="text-[7.5px] bg-slate-200 text-slate-600 px-2 py-1 rounded font-black uppercase tracking-widest hover:bg-slate-300 transition-colors"
                        >
                          {useTwoAvulsos ? "Usar 1 Plano" : "Usar Múltiplos Planos"}
                        </button>
                      </div>

                      {!useTwoAvulsos ? (
                        <div className="flex gap-1.5 items-center">
                          <input
                            type="text"
                            value={newPeladaAvulsos[0].name}
                            onChange={(e) => {
                              const arr = [...newPeladaAvulsos];
                              arr[0].name = e.target.value;
                              setNewPeladaAvulsos(arr);
                            }}
                            className="flex-[2] p-2.5 rounded-xl bg-white border border-slate-200 outline-none font-bold text-xs shadow-sm focus:border-indigo-300 transition-colors"
                            placeholder="Ex: Visitante"
                          />
                          <input
                            type="number"
                            value={newPeladaAvulsos[0].fee}
                            onChange={(e) => {
                              const arr = [...newPeladaAvulsos];
                              arr[0].fee = e.target.value;
                              setNewPeladaAvulsos(arr);
                            }}
                            className="flex-1 p-2.5 rounded-xl bg-white border border-slate-200 outline-none font-bold text-xs shadow-sm focus:border-indigo-300 transition-colors"
                            placeholder="R$"
                          />
                        </div>
                      ) : (
                        <>
                          {newPeladaAvulsos.map((av, idx) => (
                            <div key={idx} className="flex gap-1.5 items-center">
                              <input
                                type="text"
                                value={av.name}
                                onChange={(e) => {
                                  const arr = [...newPeladaAvulsos];
                                  arr[idx].name = e.target.value;
                                  setNewPeladaAvulsos(arr);
                                }}
                                className="flex-[2] p-2.5 rounded-xl bg-white border border-slate-200 outline-none font-bold text-xs shadow-sm focus:border-indigo-300 transition-colors"
                                placeholder="Ex: Avulso 2H"
                              />
                              <input
                                type="number"
                                value={av.fee}
                                onChange={(e) => {
                                  const arr = [...newPeladaAvulsos];
                                  arr[idx].fee = e.target.value;
                                  setNewPeladaAvulsos(arr);
                                }}
                                className="flex-1 p-2.5 rounded-xl bg-white border border-slate-200 outline-none font-bold text-xs shadow-sm focus:border-indigo-300 transition-colors"
                                placeholder="R$"
                              />
                              {idx > 0 && (
                                <button
                                  onClick={() =>
                                    setNewPeladaAvulsos(
                                      newPeladaAvulsos.filter((_, i) => i !== idx)
                                    )
                                  }
                                  className="p-2.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors shadow-sm"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          ))}
                          <button
                            onClick={() =>
                              setNewPeladaAvulsos([
                                ...newPeladaAvulsos,
                                { id: "avulso_" + Date.now(), name: "", fee: "" },
                              ])
                            }
                            className="w-full py-2.5 border border-dashed border-slate-300 text-slate-500 rounded-lg font-bold text-[9px] uppercase hover:bg-white transition-colors shadow-inner"
                          >
                            + Adicionar Plano
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={async () => {
                      if (!newPeladaData.name) return;
                      const nP = {
                        id: Date.now(),
                        ...newPeladaData,
                        avulsoPlans: newPeladaAvulsos.map((a) => ({
                          ...a,
                          fee: Number(a.fee),
                        })),
                        ownerId: user.uid,
                        members: [user.uid],
                        admins: [user.uid],
                        inviteCode: Math.random()
                          .toString(36)
                          .substring(2, 8)
                          .toUpperCase(),
                        adminCode: Math.random()
                          .toString(36)
                          .substring(2, 8)
                          .toUpperCase(),
                        history: [],
                        expenses: [],
                        paymentLog: [],
                        currentCash: 0,
                        incompatibilities: [],
                      };
                      await setDoc(
                        doc(
                          db,
                          "artifacts",
                          appId,
                          "public",
                          "data",
                          "peladas",
                          nP.id.toString()
                        ),
                        nP
                      );
                      setIsNewPeladaModalOpen(false);
                      setNewPeladaData({
                        name: "",
                        monthlyFee: "50",
                        currentCash: "0",
                        sport: "futebol",
                        drawMode: "balanced",
                        gameDay: 3,
                        paymentMethod: "",
                        location: "",
                        court: "",
                        startTime: "20:00",
                        endTime: "22:00",
                        maxPlayers: 18,
                      });
                      setNewPeladaAvulsos([
                        { id: "avulso1", name: "Avulso", fee: "20" },
                      ]);
                      setUseTwoAvulsos(false);
                    }}
                    className={`w-full py-4 text-white rounded-xl font-black uppercase italic shadow-md mt-5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-[11px]`}
                  >
                    Criar Grupo Agora
                  </button>

                  <button
                    onClick={() => setIsNewPeladaModalOpen(false)}
                    className="w-full py-3 text-slate-400 font-bold uppercase text-[9px] mt-1 tracking-widest hover:text-slate-600 transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {view === "pelada-list" && (
            <div className="min-h-screen bg-slate-50 pb-20 animate-in fade-in duration-700">
              <header
                className={`p-5 text-white shadow-md flex justify-between items-center sticky top-0 z-10 bg-indigo-700`}
              >
                <div className="w-8"></div>
                <h1 className="font-black italic uppercase tracking-tight text-lg">
                  Gestor Pelada
                </h1>
                <button
                  onClick={() => signOut(auth)}
                  className="bg-white/10 p-2 rounded-lg hover:bg-white/20 transition-all active:scale-95"
                >
                  <LogIn className="rotate-180" size={16} />
                </button>
              </header>
              <main className="max-w-2xl mx-auto p-3">
                <div
                  className={`p-6 rounded-2xl border-2 border-dashed mt-4 mb-6 text-center flex flex-col items-center bg-indigo-50/50 border-indigo-200`}
                >
                  <Share2 className={`mb-2 text-indigo-400`} size={28} />
                  <h3
                    className={`font-black uppercase italic mb-4 text-indigo-700 text-xs`}
                  >
                    Entrar com Código
                  </h3>
                  <div className="flex gap-2 w-full max-w-xs">
                    <input
                      type="text"
                      placeholder="A1B2C3"
                      className="flex-1 p-3 rounded-xl bg-white border border-slate-200 text-center font-black uppercase outline-none focus:border-indigo-400 transition-all shadow-sm text-xs"
                      maxLength={6}
                      value={inviteCodeInput}
                      onChange={(e) =>
                        setInviteCodeInput(e.target.value.toUpperCase())
                      }
                    />
                    <button
                      onClick={handleJoinGroup}
                      className={`text-white px-6 rounded-xl font-black uppercase shadow-sm bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-[10px]`}
                    >
                      Entrar
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center mb-4 px-1">
                  <h2 className="font-black italic uppercase text-slate-800 text-sm">
                    Meus Grupos
                  </h2>
                  <button
                    onClick={() => setIsNewPeladaModalOpen(true)}
                    className={`text-white p-3 rounded-full shadow-md active:scale-95 transition-all bg-indigo-600 hover:bg-indigo-700`}
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="space-y-3">
                  {peladas.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        setSelectedPeladaId(p.id);
                        setView("manage");
                      }}
                      className={`bg-white p-4 rounded-2xl shadow-sm border flex items-center justify-between cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all border-slate-200 active:scale-[0.98]`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-3 rounded-xl shadow-inner ${
                            String(p.sport || "futebol").trim().toLowerCase() === "volei"
                              ? "bg-indigo-50 text-indigo-600"
                              : "bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          {String(p.sport || "futebol").trim().toLowerCase() === "volei" ? (
                            <Volleyball size={24} />
                          ) : (
                            <SoccerBall size={24} />
                          )}
                        </div>
                        <div>
                          <h3 className="font-black uppercase italic text-slate-800 text-sm leading-none">
                            {String(p.name || "")}
                          </h3>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                            {(p.members || []).length} Inscritos
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="text-slate-300" size={18} />
                    </div>
                  ))}
                </div>
              </main>
            </div>
          )}

          {view === "manage" && currentPelada && (
            <GroupManageScreen
              currentPelada={currentPelada}
              peladaPlayers={peladaPlayers}
              setView={setView}
            />
          )}
          {view === "manage" && !currentPelada && (
             <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
               <Loader2 size={48} className="animate-spin text-indigo-400 mb-4" />
               <p className="font-bold text-slate-500 uppercase tracking-widest text-xs mb-6">Carregando Informações do Grupo...</p>
               <button onClick={() => setView('pelada-list')} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-black uppercase text-[10px] shadow-sm">
                 Voltar para o Início
               </button>
             </div>
          )}
      </AppContext.Provider>
    </ErrorBoundary>
  );
}
