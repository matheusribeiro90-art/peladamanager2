import React, {
  useState,
  useEffect,
  useMemo,
  createContext,
  useContext,
} from "react";
import {
  Users,
  Trophy,
  DollarSign,
  Plus,
  Trash2,
  Star,
  CheckCircle2,
  XCircle,
  Shuffle,
  ArrowLeft,
  Calendar,
  ChevronRight,
  CircleDot,
  Volleyball,
  Settings,
  Pencil,
  X,
  Crown,
  Play,
  CheckSquare,
  Square,
  Award,
  TrendingUp,
  Filter,
  Circle,
  AlertTriangle,
  Loader2,
  Share2,
  Copy,
  LogIn,
  RotateCcw,
  ArrowLeftRight,
  Swords,
  History as HistoryIcon,
  Lock,
  Printer,
  GitPullRequestDraft,
  LogOut,
  ImageIcon,
  Zap,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithCustomToken,
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  sendPasswordResetEmail,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  onSnapshot,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

// =========================================================================
// CONFIGURAÇÃO FIREBASE & SEGURANÇA
// =========================================================================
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

const APP_MASTER_CODE = "BOLA10";

// =========================================================================
// ÍCONES PERSONALIZADOS
// =========================================================================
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

// =========================================================================
// COMPONENTE: JOGADORES (INCLUI PESQUISA)
// =========================================================================
const PlayersTab = ({ currentPelada, peladaPlayers }) => {
  const { db, appId, showConfirm, showRatings, theme, isVolley, isAdmin } =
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
  const [sortBy, setSortBy] = useState("name");
  const [searchTerm, setSearchTerm] = useState("");

  const isRandomMode = currentPelada?.drawMode === "random";
  const hasTwoAvulsos = currentPelada?.hasTwoAvulsos === true;

  const activePlayers = useMemo(
    () => peladaPlayers.filter((p) => p.isPlayingToday !== false),
    [peladaPlayers]
  );
  const isAllSelected =
    activePlayers.length === peladaPlayers.length && peladaPlayers.length > 0;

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
        { ...p, isPlayingToday: nextState }
      )
    );
    await Promise.all(promises);
  };

  const togglePlayingToday = async (p) => {
    await setDoc(
      doc(db, "artifacts", appId, "public", "data", "players", p.id.toString()),
      { ...p, isPlayingToday: p.isPlayingToday === false ? true : false }
    );
  };

  const savePlayer = async () => {
    if (!newPlayer.name) return;
    const cleanName = newPlayer.name.trim(); // Remove espaços vazios
    const pToSave = editingPlayerId
      ? {
          ...newPlayer,
          name: cleanName,
          id: editingPlayerId,
          peladaId: currentPelada.id,
        }
      : {
          ...newPlayer,
          name: cleanName,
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
    let filtered = peladaPlayers;
    if (searchTerm.trim()) {
      const lowerTerm = searchTerm.toLowerCase();
      filtered = peladaPlayers.filter((p) =>
        String(p.name || "")
          .toLowerCase()
          .includes(lowerTerm)
      );
    }

    return [...filtered].sort((a, b) => {
      if (sortBy === "status") {
        if (a.isPlayingToday !== b.isPlayingToday)
          return a.isPlayingToday ? -1 : 1;
        return String(a.name || "").localeCompare(String(b.name || ""));
      }
      if (sortBy === "name")
        return String(a.name || "").localeCompare(String(b.name || ""));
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
        if (a.type !== b.type)
          return String(a.type || "").localeCompare(String(b.type || ""));
        return String(a.name || "").localeCompare(String(b.name || ""));
      }
      return 0;
    });
  }, [peladaPlayers, sortBy, searchTerm]);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end px-4 pt-4 mb-2">
        <div>
          <h2 className="text-xl font-black italic uppercase text-slate-800">
            Inscritos
          </h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            {activePlayers.length} atletas hoje
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleAllPlayers}
            className={`text-[10px] font-black uppercase px-3 py-2 rounded-xl transition-all ${theme.textSec} ${theme.bgLight}`}
          >
            {isAllSelected ? "Limpar" : "Todos"}
          </button>
          {isAdmin && (
            <button
              onClick={() => {
                setEditingPlayerId(null);
                setIsPlayerFormOpen(true);
              }}
              className={`text-white p-3 rounded-2xl shadow-lg active:scale-95 transition-all ${theme.bgMain}`}
            >
              <Plus size={20} />
            </button>
          )}
        </div>
      </div>

      <div className="px-4 mb-2">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            type="text"
            placeholder="Pesquisar atleta..."
            className={`w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none transition-all text-xs font-bold text-slate-700 shadow-sm ${theme.ring}`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between px-4 mb-2 bg-slate-100 p-2 rounded-2xl border border-slate-200 shadow-inner mx-4">
        <div className="flex items-center gap-1 text-[10px] font-black uppercase text-slate-500">
          <Filter size={14} /> Ordenar:
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="text-[10px] font-bold text-slate-700 bg-transparent outline-none cursor-pointer uppercase"
        >
          <option value="name">A-Z</option>
          <option value="status">Presença</option>
          <option value="rating">Técnica</option>
          <option value="gender">Gênero</option>
          <option value="type">Plano</option>
        </select>
      </div>

      <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden mx-2">
        <div className="divide-y divide-slate-100">
          {sortedPlayers.length === 0 && (
            <div className="py-16 text-center text-slate-300">
              <Users size={48} className="mx-auto mb-4 opacity-50" />
              <p className="font-bold uppercase italic">
                Vazio ou Não Encontrado
              </p>
            </div>
          )}
          {sortedPlayers.map((player) => (
            <div
              key={player.id}
              className={`p-4 px-5 flex items-center justify-between transition-all ${
                player.isPlayingToday === false
                  ? "opacity-50 grayscale bg-slate-50"
                  : ""
              }`}
            >
              <div className="flex items-center gap-4">
                <button onClick={() => togglePlayingToday(player)}>
                  {player.isPlayingToday !== false ? (
                    <CheckCircle2 className="text-emerald-500" size={26} />
                  ) : (
                    <Circle className="text-slate-300" size={26} />
                  )}
                </button>
                <div
                  className={`relative w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg ${
                    player.gender === "F" ? "bg-pink-500" : "bg-blue-500"
                  } shadow-md`}
                >
                  {String(player.name || "?").trim()[0]}
                  {player.admStatus !== "comum" && (
                    <div
                      className={`absolute -top-2 -left-2 text-white w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${theme.bgSec}`}
                    >
                      <Crown size={10} />
                    </div>
                  )}
                  {player.isSpecial && (
                    <div
                      className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm"
                      title={isVolley ? "Líbero" : "Goleiro"}
                    >
                      {isVolley ? (
                        <LiberoIcon size={12} />
                      ) : (
                        <GloveIcon size={12} />
                      )}
                    </div>
                  )}
                </div>
                <div>
                  <h3
                    className={`font-black text-slate-800 uppercase italic text-sm ${
                      player.isPlayingToday === false
                        ? "line-through opacity-50"
                        : ""
                    }`}
                  >
                    {String(player.name || "").trim()}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-[8px] uppercase px-1.5 py-0.5 rounded font-black ${
                        player.type === "mensalista"
                          ? `${theme.bgLight} ${theme.textSec}`
                          : "bg-orange-100 text-orange-600"
                      }`}
                    >
                      {String(player.type || "mensalista")}
                    </span>
                    {showRatings && !isRandomMode && (
                      <div className="flex gap-1">
                        {Array.from({ length: Number(player.rating || 1) }).map(
                          (_, i) => (
                            <div
                              key={i}
                              className="w-1 h-1 bg-yellow-400 rounded-full"
                            ></div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {isAdmin && (
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setEditingPlayerId(player.id);
                      setNewPlayer({ ...player });
                      setIsPlayerFormOpen(true);
                    }}
                    className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100"
                  >
                    <Pencil size={18} />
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
                    className="p-2.5 bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Modal Jogador */}
      {isPlayerFormOpen && isAdmin && (
        <div className="fixed inset-0 z-[110] flex items-end md:items-center justify-center bg-slate-900/80 backdrop-blur-sm p-0 md:p-6">
          <div className="bg-white w-full max-w-xl md:rounded-[2.5rem] rounded-t-[2.5rem] shadow-2xl p-8 max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-10">
            <div className="flex justify-between items-center mb-6">
              <h2
                className={`text-xl font-black italic uppercase ${theme.textMain}`}
              >
                {editingPlayerId ? "Editar Atleta" : "Novo Atleta"}
              </h2>
              <button
                onClick={() => setIsPlayerFormOpen(false)}
                className="p-2 bg-slate-100 rounded-full"
              >
                <X size={20} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Nome Completo"
                className={`w-full md:col-span-3 px-5 py-3 rounded-2xl bg-slate-50 outline-none font-bold ${theme.ring} border-2 border-transparent transition-all`}
                value={newPlayer.name}
                onChange={(e) =>
                  setNewPlayer({ ...newPlayer, name: e.target.value })
                }
              />

              <div className="flex gap-3 md:col-span-3">
                <button
                  onClick={() => setNewPlayer({ ...newPlayer, gender: "M" })}
                  className={`flex-1 py-3 rounded-2xl font-black text-xs uppercase ${
                    newPlayer.gender === "M"
                      ? "bg-blue-500 text-white shadow-md"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  Homem
                </button>
                <button
                  onClick={() => setNewPlayer({ ...newPlayer, gender: "F" })}
                  className={`flex-1 py-3 rounded-2xl font-black text-xs uppercase ${
                    newPlayer.gender === "F"
                      ? "bg-pink-500 text-white shadow-md"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  Mulher
                </button>
              </div>

              <div className="md:col-span-3 flex gap-2 p-1 bg-slate-100 rounded-2xl">
                {["comum", "adm-pagante", "adm-isento"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setNewPlayer({ ...newPlayer, admStatus: s })}
                    className={`flex-1 py-2.5 rounded-xl font-black text-[9px] uppercase transition-all ${
                      newPlayer.admStatus === s
                        ? `bg-white shadow-sm ${theme.textSec}`
                        : "text-slate-400"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="md:col-span-3 flex gap-2 p-1 bg-slate-100 rounded-2xl">
                <button
                  onClick={() =>
                    setNewPlayer({ ...newPlayer, type: "mensalista" })
                  }
                  className={`flex-1 py-2.5 rounded-xl font-black text-[9px] uppercase transition-all ${
                    newPlayer.type === "mensalista"
                      ? `bg-white shadow-sm ${theme.textSec}`
                      : "text-slate-400"
                  }`}
                >
                  Mensal
                </button>

                {hasTwoAvulsos ? (
                  <>
                    <button
                      onClick={() =>
                        setNewPlayer({ ...newPlayer, type: "avulso2h" })
                      }
                      className={`flex-1 py-2.5 rounded-xl font-black text-[9px] uppercase transition-all ${
                        newPlayer.type === "avulso2h"
                          ? "bg-white text-orange-600 shadow-sm"
                          : "text-slate-400"
                      }`}
                    >
                      Avulso 2H
                    </button>
                    <button
                      onClick={() =>
                        setNewPlayer({ ...newPlayer, type: "avulso3h" })
                      }
                      className={`flex-1 py-2.5 rounded-xl font-black text-[9px] uppercase transition-all ${
                        newPlayer.type === "avulso3h"
                          ? "bg-white text-red-600 shadow-sm"
                          : "text-slate-400"
                      }`}
                    >
                      Avulso 3H
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() =>
                      setNewPlayer({ ...newPlayer, type: "avulso" })
                    }
                    className={`flex-1 py-2.5 rounded-xl font-black text-[9px] uppercase transition-all ${
                      newPlayer.type === "avulso"
                        ? "bg-white text-orange-600 shadow-sm"
                        : "text-slate-400"
                    }`}
                  >
                    Avulso
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl md:col-span-3">
                <span className="text-[10px] font-black uppercase text-slate-500">
                  {isVolley ? "Líbero" : "Goleiro"}?
                </span>
                <button
                  onClick={() =>
                    setNewPlayer({
                      ...newPlayer,
                      isSpecial: !newPlayer.isSpecial,
                    })
                  }
                  className={`w-12 h-6 rounded-full relative transition-all ${
                    newPlayer.isSpecial ? theme.bgSec : "bg-slate-300"
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${
                      newPlayer.isSpecial ? "left-7" : "left-1"
                    }`}
                  ></div>
                </button>
              </div>

              {!isRandomMode && (
                <div className="md:col-span-3 text-center py-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2">
                    Avaliação Técnica
                  </p>
                  <div className="flex justify-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={28}
                        className={`cursor-pointer transition-all ${
                          star <= newPlayer.rating
                            ? "fill-yellow-400 text-yellow-400 scale-110"
                            : "text-slate-200"
                        }`}
                        onClick={() =>
                          setNewPlayer({ ...newPlayer, rating: star })
                        }
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={savePlayer}
              className={`w-full mt-6 text-white py-4 rounded-2xl font-black uppercase italic shadow-lg active:scale-95 transition-all ${theme.bgMain}`}
            >
              Salvar Atleta
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// COMPONENTE: TIMES E SORTEIO PRO (NOVO PAINEL DE JOGO ALEATÓRIO E SORTEIO)
// =========================================================================
const TeamsTab = ({ currentPelada, peladaPlayers, setActiveTab }) => {
  const {
    db,
    appId,
    showAlert,
    showConfirm,
    theme,
    isVolley,
    isAdmin,
    showRatings,
  } = useContext(AppContext);

  // Estados do Sorteio
  const [playersPerTeam, setPlayersPerTeam] = useState(6);
  const [generatedTeams, setGeneratedTeams] = useState([]);
  const [teamWins, setTeamWins] = useState({});
  const [teamMatches, setTeamMatches] = useState({});
  const [isMatchActive, setIsMatchActive] = useState(false);
  const [presenceConfirmMode, setPresenceConfirmMode] = useState(false);
  const [confirmedPlayers, setConfirmedPlayers] = useState([]);
  const [selectedForSwap, setSelectedForSwap] = useState(null);
  const [swapHistory, setSwapHistory] = useState([]);
  const [currentMatch, setCurrentMatch] = useState({ t1: "", t2: "" });
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Estados do Modo Aleatório (Painel Tático)
  const [randomSessionStats, setRandomSessionStats] = useState({});
  const [playerPositions, setPlayerPositions] = useState({});

  // Regras
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);
  const [ruleP1, setRuleP1] = useState("");
  const [ruleP2, setRuleP2] = useState("");

  const incompatibilities = useMemo(
    () => currentPelada.incompatibilities || [],
    [currentPelada]
  );
  const isRandomMode = currentPelada.drawMode === "random";
  const activePlayers = useMemo(
    () => peladaPlayers.filter((p) => p.isPlayingToday !== false),
    [peladaPlayers]
  );

  useEffect(() => {
    if (isRandomMode) {
      if (currentPelada?.draftMatch?.randomStats)
        setRandomSessionStats(currentPelada.draftMatch.randomStats);
      if (currentPelada?.draftMatch?.playerPositions)
        setPlayerPositions(currentPelada.draftMatch.playerPositions);
    } else {
      if (currentPelada?.activeMatch) {
        const am = currentPelada.activeMatch;
        try {
          setGeneratedTeams(JSON.parse(am.generatedTeams || "[]"));
        } catch (e) {
          setGeneratedTeams([]);
        }
        setTeamWins(am.teamWins || {});
        setTeamMatches(am.teamMatches || {});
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
        setCurrentMatch({ t1: "", t2: "" });
      }
    }
  }, [currentPelada?.activeMatch, currentPelada?.draftMatch, isRandomMode]);

  const alphabeticalPlayers = useMemo(() => {
    return peladaPlayers
      .filter((p) => p.isPlayingToday !== false)
      .sort((a, b) =>
        String(a.name || "")
          .trim()
          .localeCompare(String(b.name || "").trim())
      );
  }, [peladaPlayers]);

  const updateRandomPosition = (playerId, pos) => {
    const newPositions = { ...playerPositions, [playerId]: pos };
    setPlayerPositions(newPositions);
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
        draftMatch: {
          randomStats: randomSessionStats,
          playerPositions: newPositions,
          lastUpdate: Date.now(),
        },
      },
      { merge: true }
    ).catch(console.error);
  };

  const handleRegisterRandomMatch = (winner) => {
    // 't1', 't2', or 'draw'
    const t1Players = activePlayers.filter(
      (p) => playerPositions[p.id] === "t1"
    );
    const t2Players = activePlayers.filter(
      (p) => playerPositions[p.id] === "t2"
    );

    if (t1Players.length === 0 && t2Players.length === 0) {
      showAlert(
        "Selecione os jogadores em T1 ou T2 antes de registrar a partida!"
      );
      return;
    }

    const newStats = { ...randomSessionStats };

    const processTeam = (teamArray, isWinner) => {
      teamArray.forEach((p) => {
        if (!newStats[p.id]) newStats[p.id] = { wins: 0, matches: 0 };
        newStats[p.id].matches += 1;
        if (isWinner) newStats[p.id].wins += 1;
      });
    };

    processTeam(t1Players, winner === "t1");
    processTeam(t2Players, winner === "t2");

    setRandomSessionStats(newStats);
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
        draftMatch: {
          randomStats: newStats,
          playerPositions,
          lastUpdate: Date.now(),
        },
      },
      { merge: true }
    ).catch(console.error);

    showAlert(
      `Partida registrada com sucesso! ${
        winner === "draw"
          ? "Foi Empate!"
          : winner === "t1"
          ? "T1 Venceu!"
          : "T2 Venceu!"
      }`
    );
  };

  const finishRandomMatch = async () => {
    const playedIds = activePlayers.map((p) => p.id);
    const todayStr = new Date().toLocaleDateString("pt-BR");
    const currentMonthStr = new Date().toLocaleString("pt-BR", {
      month: "long",
    });

    const sessionResult = {
      id: Date.now(),
      date: todayStr,
      mode: "random",
      confirmedIds: playedIds,
      randomStats: randomSessionStats,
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
          draftMatch: null,
        }
      ),
    ];

    peladaPlayers.forEach((p) => {
      if (playedIds.includes(p.id)) {
        const stats = randomSessionStats[p.id] || { wins: 0, matches: 0 };
        let nWins = Number(p.wins || 0) + stats.wins;
        let sMatches = Number(p.matches || 0) + stats.matches;

        let nDebt = Number(p.debt || 0);
        let nDebtDetails = p.debtDetails ? [...p.debtDetails] : [];

        if (p.admStatus !== "adm-isento") {
          if (p.type === "avulso") {
            nDebt += Number(
              currentPelada?.sessionFee || currentPelada?.sessionFee2h || 0
            );
            nDebtDetails.push(`Avulso: ${todayStr}`);
          } else if (p.type === "avulso2h") {
            nDebt += Number(currentPelada?.sessionFee2h || 0);
            nDebtDetails.push(`Avulso 2H: ${todayStr}`);
          } else if (p.type === "avulso3h") {
            nDebt += Number(currentPelada?.sessionFee3h || 0);
            nDebtDetails.push(`Avulso 3H: ${todayStr}`);
          } else if (p.type === "mensalista" && !p.hasPlayedThisMonth) {
            nDebt += Number(currentPelada?.monthlyFee || 0);
            nDebtDetails.push(`Mensalidade: ${currentMonthStr}`);
          }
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
    setRandomSessionStats({});
    setPlayerPositions({});
    setActiveTab("historico");
    showAlert("Pelada Aleatória encerrada! Dados salvos e cobranças geradas.");
  };

  if (isRandomMode) {
    return (
      <div className="space-y-4 mt-4 animate-in fade-in">
        <div className="bg-white p-4 md:p-6 rounded-[2rem] shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2
                className={`text-lg font-black italic uppercase ${theme.textMain}`}
              >
                Painel de Jogo
              </h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase italic">
                Modo Aleatório Rápido
              </p>
            </div>
            <div className="bg-slate-100 p-2 rounded-xl text-slate-500">
              <Zap size={20} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-6">
            <button
              onClick={() => handleRegisterRandomMatch("t1")}
              className={`py-4 rounded-xl text-white font-black uppercase shadow-md active:scale-95 transition-transform text-[10px] ${theme.bgMain}`}
            >
              Vitória T1
            </button>
            <button
              onClick={() => handleRegisterRandomMatch("draw")}
              className="py-4 bg-slate-200 text-slate-600 rounded-xl font-black uppercase shadow-sm active:scale-95 transition-transform text-[10px]"
            >
              Empate
            </button>
            <button
              onClick={() => handleRegisterRandomMatch("t2")}
              className={`py-4 rounded-xl text-white font-black uppercase shadow-md active:scale-95 transition-transform text-[10px] ${theme.bgSec}`}
            >
              Vitória T2
            </button>
          </div>

          <div className="flex justify-between text-[10px] font-black uppercase text-slate-400 mb-2 px-2">
            <span>Atletas Presentes ({alphabeticalPlayers.length})</span>
            <span className="text-center">Tático</span>
          </div>

          <div className="divide-y divide-slate-100 bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-inner">
            {alphabeticalPlayers.length === 0 && (
              <div className="py-8 text-center text-slate-400 font-bold uppercase italic text-xs">
                Nenhum atleta marcado como presente na aba de Inscritos.
              </div>
            )}
            {alphabeticalPlayers.map((p) => {
              const stats = randomSessionStats[p.id] || { wins: 0, matches: 0 };
              const pos = playerPositions[p.id] || "bench";

              const nameParts = String(p.name || "")
                .trim()
                .split(/\s+/);
              const displayName =
                nameParts.length > 1
                  ? `${nameParts[0]} ${nameParts[nameParts.length - 1][0]}.`
                  : nameParts[0];

              return (
                <div
                  key={p.id}
                  className="p-1.5 px-3 flex items-center justify-between bg-white hover:bg-slate-50 transition-colors gap-2 border-b border-slate-50 last:border-0"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="font-black uppercase italic text-xs text-slate-800 truncate">
                      {displayName}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase mt-0.5 whitespace-nowrap">
                      <span className="text-emerald-500 font-black">
                        {stats.wins}V
                      </span>{" "}
                      / {stats.matches}J
                    </span>
                  </div>

                  <div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200 shrink-0">
                    <button
                      onClick={() => updateRandomPosition(p.id, "t1")}
                      className={`px-2 py-1 rounded-md text-[9px] font-black uppercase transition-all ${
                        pos === "t1"
                          ? theme.bgMain + " text-white shadow-sm"
                          : "text-slate-400"
                      }`}
                    >
                      T1
                    </button>
                    <button
                      onClick={() => updateRandomPosition(p.id, "bench")}
                      className={`px-2 py-1 rounded-md text-[9px] font-black uppercase transition-all ${
                        pos === "bench"
                          ? "bg-white text-slate-700 shadow-sm"
                          : "text-slate-400"
                      }`}
                    >
                      Bco
                    </button>
                    <button
                      onClick={() => updateRandomPosition(p.id, "t2")}
                      className={`px-2 py-1 rounded-md text-[9px] font-black uppercase transition-all ${
                        pos === "t2"
                          ? theme.bgSec + " text-white shadow-sm"
                          : "text-slate-400"
                      }`}
                    >
                      T2
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() =>
              showConfirm(
                "Isso vai salvar no histórico e processar as cobranças no Caixa. Confirmar?",
                finishRandomMatch
              )
            }
            className={`w-full mt-6 py-5 text-white rounded-2xl font-black uppercase shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all ${theme.bgMain}`}
          >
            <CheckCircle2 size={18} /> Encerrar Pelada e Salvar
          </button>
          <button
            onClick={async () => {
              setRandomSessionStats({});
              setPlayerPositions({});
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
            className="w-full mt-4 text-[10px] font-black text-slate-400 uppercase italic hover:text-red-500 transition-colors"
          >
            Zerar Valores e Times Acima
          </button>
        </div>
      </div>
    );
  }

  const syncMatchToCloud = async (wins, mtch, teams, cMatch) => {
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
            teamWins: wins || teamWins,
            teamMatches: mtch || teamMatches,
            currentMatch: cMatch || currentMatch,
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

    for (let i = 0; i < 15000; i++) {
      let pool = [...activePlayers].sort(() => Math.random() - 0.5);

      let women = pool.filter((p) => p.gender === "F");
      let specials = pool.filter((p) => p.gender !== "F" && p.isSpecial);
      let men = pool.filter((p) => p.gender !== "F" && !p.isSpecial);

      let draftPool = [...women, ...specials, ...men];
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

      const penalty =
        starsDiff * 1000000 +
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

    setGeneratedTeams(bestTeams);
    const initialWins = {},
      initialMatches = {};
    bestTeams.forEach((_, i) => {
      initialWins[i] = 0;
      initialMatches[i] = 0;
    });
    setTeamWins(initialWins);
    setTeamMatches(initialMatches);
    setSelectedForSwap(null);
    setSwapHistory([]);
    setCurrentMatch({ t1: "", t2: "" });
    syncDraftToCloud(bestTeams);
  };

  const handleSwapPlayer = (tIdx, pIdx) => {
    if (isMatchActive) return;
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
      syncDraftToCloud(newTeams);
    }
  };

  const undoLastSwap = () => {
    if (swapHistory.length === 0) return;
    const previousState = swapHistory[swapHistory.length - 1];
    setGeneratedTeams(previousState);
    setSwapHistory(swapHistory.slice(0, -1));
    setSelectedForSwap(null);
    syncDraftToCloud(previousState);
  };

  const handleMatchResult = (winnerIdx, isDraw) => {
    const newWins = { ...teamWins };
    const newMatches = { ...teamMatches };

    newMatches[currentMatch.t1] = (newMatches[currentMatch.t1] || 0) + 1;
    newMatches[currentMatch.t2] = (newMatches[currentMatch.t2] || 0) + 1;
    if (!isDraw && winnerIdx !== null)
      newWins[winnerIdx] = (newWins[winnerIdx] || 0) + 1;

    setTeamWins(newWins);
    setTeamMatches(newMatches);
    syncMatchToCloud(newWins, newMatches);
    setCurrentMatch({ t1: "", t2: "" });
  };

  const finishMatch = async () => {
    const todayStr = new Date().toLocaleDateString("pt-BR");
    const currentMonthStr = new Date().toLocaleString("pt-BR", {
      month: "long",
    });
    const sessionResult = {
      id: Date.now(),
      date: todayStr,
      mode: "balanced",
      teams: generatedTeams.map((t, idx) => ({
        players: t.map((p) => p.name),
        wins: teamWins[idx] || 0,
        matches: teamMatches[idx] || 0,
      })),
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
        let tIdx = -1;
        generatedTeams.forEach((t, i) => {
          if (t.find((player) => player.id === p.id)) tIdx = i;
        });

        let nWins = Number(p.wins || 0) + (tIdx > -1 ? teamWins[tIdx] || 0 : 0);
        let sMatches =
          Number(p.matches || 0) + (tIdx > -1 ? teamMatches[tIdx] || 0 : 0);
        let nDebt = Number(p.debt || 0);
        let nDebtDetails = p.debtDetails ? [...p.debtDetails] : [];

        if (p.admStatus !== "adm-isento") {
          if (p.type === "avulso") {
            nDebt += Number(
              currentPelada?.sessionFee || currentPelada?.sessionFee2h || 0
            );
            nDebtDetails.push(`Avulso: ${todayStr}`);
          } else if (p.type === "avulso2h") {
            nDebt += Number(currentPelada?.sessionFee2h || 0);
            nDebtDetails.push(`Avulso 2H: ${todayStr}`);
          } else if (p.type === "avulso3h") {
            nDebt += Number(currentPelada?.sessionFee3h || 0);
            nDebtDetails.push(`Avulso 3H: ${todayStr}`);
          } else if (p.type === "mensalista" && !p.hasPlayedThisMonth) {
            nDebt += Number(currentPelada?.monthlyFee || 0);
            nDebtDetails.push(`Mensalidade: ${currentMonthStr}`);
          }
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
    setTeamWins({});
    setTeamMatches({});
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
              title: "Times Sorteados",
              text: `⚽ Times sorteados no Pelada Manager: ${currentPelada.name}`,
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
    <div className="space-y-4">
      {!isMatchActive ? (
        <section className="bg-white p-4 md:p-6 rounded-[2rem] shadow-sm border border-slate-200 mt-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2
                className={`text-lg font-black italic uppercase ${theme.textMain}`}
              >
                Times
              </h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase italic">
                {activePlayers.length} inscritos hoje
              </p>
            </div>
            {isAdmin && (
              <button
                onClick={() => setIsRulesModalOpen(true)}
                className={`px-3 py-2 rounded-xl text-[9px] font-black uppercase flex items-center gap-1 transition-all ${
                  incompatibilities.length > 0
                    ? theme.bgMain + " text-white shadow-md"
                    : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                }`}
              >
                <GitPullRequestDraft size={14} /> Regras (
                {incompatibilities.length})
              </button>
            )}
          </div>

          <div
            className={`p-4 rounded-[1.5rem] flex flex-col md:flex-row items-center justify-between gap-4 mb-4 border shadow-inner ${theme.bgLight} ${theme.borderLight}`}
          >
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-black uppercase opacity-60">
                Jogadores:
              </span>
              <button
                onClick={() =>
                  setPlayersPerTeam(Math.max(2, playersPerTeam - 1))
                }
                className={`w-6 h-6 flex items-center justify-center rounded-full bg-white font-black shadow-sm ${theme.textSec}`}
              >
                -
              </button>
              <span
                className={`text-xl font-black w-6 text-center ${theme.textMain}`}
              >
                {playersPerTeam}
              </span>
              <button
                onClick={() =>
                  setPlayersPerTeam(Math.min(12, playersPerTeam + 1))
                }
                className={`w-6 h-6 flex items-center justify-center rounded-full bg-white font-black shadow-sm ${theme.textSec}`}
              >
                +
              </button>
            </div>
            <button
              onClick={generateTeams}
              className={`w-full md:w-auto text-white px-6 py-2.5 rounded-xl font-black uppercase italic shadow-lg active:scale-95 transition-all flex justify-center items-center gap-2 ${theme.bgMain}`}
            >
              <Shuffle size={14} /> Sortear
            </button>
          </div>

          {generatedTeams.length > 0 && (
            <div className="animate-in fade-in duration-500">
              <div className="flex justify-between items-center mb-2 px-1">
                <p className="text-[9px] font-black text-indigo-500 uppercase flex items-center gap-1">
                  <ArrowLeftRight size={10} /> Toque duplo para trocar
                </p>
                {swapHistory.length > 0 && (
                  <button
                    onClick={undoLastSwap}
                    className="text-[9px] font-black text-slate-600 uppercase flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-lg active:scale-95"
                  >
                    <RotateCcw size={10} /> Desfazer
                  </button>
                )}
              </div>

              {/* Área de Exportação da Imagem */}
              <div
                id="teams-export-area"
                className="p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-6"
              >
                <div className="text-center mb-6">
                  <h3 className="text-xl font-black italic uppercase text-slate-800 tracking-tighter">
                    🏆 {currentPelada.name}
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {new Date().toLocaleDateString("pt-BR")} •{" "}
                    {activePlayers.length} Atletas Inscritos
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  {generatedTeams.map((team, tIdx) => (
                    <div
                      key={tIdx}
                      className={`bg-white border-2 rounded-xl overflow-hidden shadow-sm ${theme.borderLight}`}
                    >
                      <div
                        className={`p-2 px-3 flex justify-between items-center text-white font-black italic text-xs ${theme.bgMain}`}
                      >
                        <span>Time {tIdx + 1}</span>
                        <div className="flex gap-2">
                          <span className="bg-white/20 px-1.5 py-0.5 rounded-full text-[9px]">
                            {team.length} jog
                          </span>
                          {showRatings && (
                            <span className="bg-white/20 px-1.5 py-0.5 rounded-full text-[9px]">
                              Nota:{" "}
                              {team.reduce(
                                (a, b) => a + Number(b.rating || 0),
                                0
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="p-2 space-y-1">
                        {team.map((p, pIdx) => {
                          const isSel =
                            selectedForSwap?.tIdx === tIdx &&
                            selectedForSwap?.pIdx === pIdx;
                          return (
                            <button
                              key={p.id}
                              onClick={() => handleSwapPlayer(tIdx, pIdx)}
                              className={`w-full flex items-center justify-between p-1.5 rounded transition-all border ${
                                isSel
                                  ? "bg-indigo-50 border-indigo-400 scale-[1.02] shadow-sm"
                                  : "bg-white border-slate-100 hover:border-slate-200 shadow-sm"
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 pr-1">
                                <div
                                  className={`w-2 h-2 shrink-0 rounded-full ${
                                    p.gender === "F"
                                      ? "bg-pink-400"
                                      : "bg-blue-400"
                                  }`}
                                />
                                <span className="text-[10px] font-bold text-slate-700 uppercase italic whitespace-normal break-words leading-tight text-left">
                                  {
                                    String(p.name || "")
                                      .trim()
                                      .split(/\s+/)[0]
                                  }
                                </span>
                                {p.isSpecial && (
                                  <span
                                    className={`shrink-0 flex items-center justify-center p-0.5 rounded bg-slate-100 text-slate-500`}
                                    title={isVolley ? "Líbero" : "Goleiro"}
                                  >
                                    {isVolley ? (
                                      <LiberoIcon size={12} />
                                    ) : (
                                      <GloveIcon size={12} />
                                    )}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleShareImage}
                  disabled={isGeneratingImage}
                  className="flex-1 bg-blue-500 text-white py-4 rounded-2xl font-black uppercase italic shadow-xl flex items-center justify-center gap-2 text-sm active:scale-95 transition-all disabled:opacity-70"
                >
                  {isGeneratingImage ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <ImageIcon size={18} />
                  )}{" "}
                  Partilhar
                </button>
                <button
                  onClick={() => {
                    syncMatchToCloud(teamWins, teamMatches, generatedTeams);
                    setIsMatchActive(true);
                  }}
                  className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase italic shadow-xl flex items-center justify-center gap-2 text-sm active:scale-95 transition-all"
                >
                  <Play size={18} /> Iniciar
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
                className="w-full mt-5 text-[10px] font-black text-slate-400 uppercase italic hover:text-red-500 transition-colors"
              >
                Apagar Sorteio Atual
              </button>
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-4 animate-in slide-in-from-bottom-4">
          <section className="bg-white p-4 md:p-6 rounded-[2rem] shadow-sm border border-slate-200">
            <h3 className="font-black text-sm uppercase text-slate-800 mb-4 flex items-center gap-2">
              <Swords size={16} className={theme.textMain} /> Próxima Partida
            </h3>

            <div className="flex flex-col items-center gap-4 mb-4">
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex-1 flex flex-wrap gap-2 justify-end">
                  {generatedTeams.map((_, i) => (
                    <button
                      key={`t1-${i}`}
                      onClick={() => {
                        const v = i;
                        setCurrentMatch((p) => ({ ...p, t1: v }));
                        syncMatchToCloud(null, null, null, {
                          ...currentMatch,
                          t1: v,
                        });
                      }}
                      className={`w-10 h-10 rounded-xl font-black text-sm flex items-center justify-center transition-all ${
                        currentMatch.t1 === i
                          ? theme.bgMain + " text-white shadow-md scale-110"
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <span className="font-black text-slate-300 text-xl px-2">
                  X
                </span>

                <div className="flex-1 flex flex-wrap gap-2 justify-start">
                  {generatedTeams.map((_, i) => (
                    <button
                      key={`t2-${i}`}
                      onClick={() => {
                        const v = i;
                        setCurrentMatch((p) => ({ ...p, t2: v }));
                        syncMatchToCloud(null, null, null, {
                          ...currentMatch,
                          t2: v,
                        });
                      }}
                      className={`w-10 h-10 rounded-xl font-black text-sm flex items-center justify-center transition-all ${
                        currentMatch.t2 === i
                          ? theme.bgSec + " text-white shadow-md scale-110"
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                Selecione os Times
              </p>
            </div>

            {currentMatch.t1 !== "" &&
              currentMatch.t2 !== "" &&
              currentMatch.t1 !== currentMatch.t2 && (
                <div className="animate-in zoom-in-95 duration-200 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase text-center mb-3 tracking-widest">
                    Resultado da Partida
                  </p>
                  <div
                    className={`grid ${
                      !isVolley ? "grid-cols-3" : "grid-cols-2"
                    } gap-2`}
                  >
                    <button
                      onClick={() => handleMatchResult(currentMatch.t1, false)}
                      className={`py-3 ${theme.bgMain} text-white rounded-lg font-black text-[10px] uppercase shadow-md active:scale-95 transition-transform`}
                    >
                      Venceu Time {Number(currentMatch.t1) + 1}
                    </button>
                    {!isVolley && (
                      <button
                        onClick={() => handleMatchResult(null, true)}
                        className="py-3 bg-slate-300 text-slate-700 rounded-lg font-black text-[10px] uppercase shadow-sm active:scale-95 transition-transform"
                      >
                        Empate
                      </button>
                    )}
                    <button
                      onClick={() => handleMatchResult(currentMatch.t2, false)}
                      className={`py-3 ${theme.bgMain} text-white rounded-lg font-black text-[10px] uppercase shadow-md active:scale-95 transition-transform`}
                    >
                      Venceu Time {Number(currentMatch.t2) + 1}
                    </button>
                  </div>
                </div>
              )}
          </section>

          <section className="bg-white p-4 md:p-6 rounded-[2rem] shadow-sm border border-slate-200">
            <h3 className="font-black text-sm uppercase text-slate-800 mb-4 flex items-center gap-2">
              <Trophy size={16} className="text-yellow-500" /> Tabela Geral
            </h3>
            <div className="space-y-2">
              {generatedTeams.map((team, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100"
                >
                  <div className="flex flex-col">
                    <span className="font-black text-xs uppercase text-slate-700 italic">
                      Time {idx + 1}
                    </span>
                    <span className="text-[8px] font-bold text-slate-400 mt-1 uppercase max-w-[120px] truncate">
                      {team.map((p) => String(p.name).split(" ")[0]).join(", ")}
                    </span>
                  </div>
                  <div className="flex gap-4 text-center">
                    <div>
                      <span className="block text-[8px] font-black uppercase text-slate-400">
                        Partidas
                      </span>
                      <span className="text-sm font-black text-slate-700">
                        {teamMatches[idx] || 0}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[8px] font-black uppercase text-emerald-400">
                        Vitórias
                      </span>
                      <span className="text-sm font-black text-emerald-600">
                        {teamWins[idx] || 0}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <button
            onClick={() => {
              setConfirmedPlayers(activePlayers.map((p) => p.id));
              setPresenceConfirmMode(true);
            }}
            className="w-full bg-slate-800 text-white py-5 rounded-2xl font-black uppercase italic shadow-xl flex items-center justify-center gap-2 text-sm active:scale-95 transition-all"
          >
            <CheckCircle2 size={18} /> Encerrar Pelada e Salvar
          </button>
          <button
            onClick={() =>
              showConfirm("Cancelar e perder este placar?", async () => {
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
              })
            }
            className="w-full mt-2 py-3 text-[10px] font-black text-slate-400 uppercase italic hover:text-red-500 transition-colors"
          >
            Cancelar Tudo
          </button>
        </div>
      )}

      {/* Modal Confirmar Presença e Encerrar */}
      {presenceConfirmMode && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 overflow-y-auto max-h-[85vh]">
            <h2
              className={`text-xl font-black italic uppercase mb-2 ${theme.textMain}`}
            >
              Confirmar Presença
            </h2>
            <div className="space-y-2 mb-8">
              {peladaPlayers.map((p) => {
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
                    className={`w-full p-4 rounded-2xl flex items-center justify-between border-2 transition-all ${
                      isConf
                        ? `${theme.bgLight} ${theme.borderMain}`
                        : "bg-white opacity-50 grayscale"
                    }`}
                  >
                    <span className="font-bold">{String(p.name || "")}</span>
                    {isConf ? (
                      <CheckSquare className={theme.textSec} />
                    ) : (
                      <Square className="text-slate-300" />
                    )}
                  </button>
                );
              })}
            </div>
            <button
              onClick={finishMatch}
              className={`w-full text-white py-5 rounded-2xl font-black uppercase italic shadow-xl active:scale-95 transition-all ${theme.bgMain}`}
            >
              Gravar no Histórico
            </button>
            <button
              onClick={() => setPresenceConfirmMode(false)}
              className="w-full text-slate-400 font-bold py-4 text-xs uppercase italic mt-2"
            >
              Voltar
            </button>
          </div>
        </div>
      )}

      {/* Modal de Regras de Sorteio */}
      {isRulesModalOpen && isAdmin && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200 p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2
              className={`text-xl font-black uppercase mb-1 italic ${theme.textMain}`}
            >
              Regras de Sorteio
            </h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase mb-6 tracking-widest leading-relaxed">
              Crie pares de jogadores que{" "}
              <strong className="text-red-500">NUNCA</strong> devem cair no
              mesmo time (ex: marido/mulher, rivais).
            </p>

            <div className="space-y-3 mb-6">
              <select
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none font-bold text-sm"
                value={ruleP1}
                onChange={(e) => setRuleP1(e.target.value)}
              >
                <option value="">Selecione o Jogador 1</option>
                {peladaPlayers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <div className="flex justify-center">
                <X size={16} className="text-slate-300" />
              </div>
              <select
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none font-bold text-sm"
                value={ruleP2}
                onChange={(e) => setRuleP2(e.target.value)}
              >
                <option value="">Selecione o Jogador 2</option>
                {peladaPlayers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <button
                onClick={addRule}
                className={`w-full py-3 mt-2 rounded-xl text-white font-black uppercase text-[10px] shadow-md transition-all ${theme.bgSec}`}
              >
                + Adicionar Restrição
              </button>
            </div>

            <div className="space-y-2 mb-6">
              {incompatibilities.length === 0 ? (
                <p className="text-center text-slate-300 text-xs font-bold uppercase italic py-4">
                  Nenhuma restrição criada
                </p>
              ) : (
                incompatibilities.map((pair, idx) => {
                  const p1 =
                    peladaPlayers.find(
                      (p) => String(p.id) === String(pair.p1 || pair[0])
                    )?.name || "Desconhecido";
                  const p2 =
                    peladaPlayers.find(
                      (p) => String(p.id) === String(pair.p2 || pair[1])
                    )?.name || "Desconhecido";
                  return (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-3 bg-red-50 border border-red-100 rounded-xl"
                    >
                      <span className="text-[10px] font-black uppercase text-red-700">
                        {p1} ⚔️ {p2}
                      </span>
                      <button
                        onClick={() => removeRule(idx)}
                        className="text-red-300 hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
            <button
              onClick={() => setIsRulesModalOpen(false)}
              className="w-full py-3 bg-slate-100 text-slate-500 rounded-xl font-black uppercase text-[10px] hover:bg-slate-200 transition-colors"
            >
              Fechar Janela
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// COMPONENTE: FINANCEIRO
// =========================================================================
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

  const hasTwoAvulsos = currentPelada?.hasTwoAvulsos === true;

  const financialStats = useMemo(() => {
    if (!currentPelada) return { cash: 0, out: 0, pending: 0, incomes: 0 };
    const transactions = currentPelada.expenses || [];
    const out = transactions.reduce(
      (acc, e) => acc + (e.type === "out" ? Number(e.value) || 0 : 0),
      0
    );
    const incomes = transactions.reduce(
      (acc, e) => acc + (e.type === "in" ? Number(e.value) || 0 : 0),
      0
    );
    const cash = (Number(currentPelada.currentCash) || 0) + incomes - out;
    const pending = peladaPlayers.reduce(
      (acc, p) => acc + (Number(p.debt) || 0),
      0
    );
    return { cash, out, incomes, pending };
  }, [peladaPlayers, currentPelada]);

  const updateFees = async (m, s, s2h, s3h, c) => {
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
        monthlyFee: Number(m || 0),
        sessionFee: Number(s || 0),
        sessionFee2h: Number(s2h || 0),
        sessionFee3h: Number(s3h || 0),
        currentCash: Number(c || 0),
      }
    );
    setIsEditingFees(false);
  };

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
        detailsStr = "Quitação Total (" + nDebtDetails.join(", ") + ")";
        nDebtDetails = [];
      } else if (
        paymentModal.selectedDetailIndices &&
        paymentModal.selectedDetailIndices.length > 0
      ) {
        const paidItems = paymentModal.selectedDetailIndices.map(
          (idx) => nDebtDetails[idx]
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
      nDebtDetails.push(`Estorno: +R$${amt.toFixed(2)}`);
      detailsStr = "Estorno de valor";
    } else {
      nDebt = amt;
      if (nDebt === 0) nDebtDetails = [];
      else nDebtDetails = [`Ajuste manual: R$${amt.toFixed(2)}`];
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

  const handleForgiveCharge = (indexToRem) => {
    showConfirm(
      "Isentar esta cobrança? (Não vai gerar registro no extrato)",
      async () => {
        const pUpd = peladaPlayers.find((p) => p.id === paymentModal.player.id);
        let nDebtDetails = pUpd.debtDetails ? [...pUpd.debtDetails] : [];
        const det = nDebtDetails[indexToRem];
        let val = 0;

        if (det.startsWith("Mensalidade"))
          val = Number(currentPelada?.monthlyFee || 0);
        else if (det.startsWith("Avulso 3H"))
          val = Number(currentPelada?.sessionFee3h || 0);
        else if (det.startsWith("Avulso 2H"))
          val = Number(currentPelada?.sessionFee2h || 0);
        else if (det.startsWith("Avulso"))
          val = Number(
            currentPelada?.sessionFee || currentPelada?.sessionFee2h || 0
          );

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

        <div className="no-print flex justify-between items-center mb-8 border-b border-slate-200 pb-4">
          <button
            onClick={() => setShowReport(false)}
            className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-black text-xs uppercase shadow-sm"
          >
            ⬅ Voltar
          </button>
          <button
            onClick={() => window.print()}
            className={`px-6 py-2.5 text-white font-black text-xs uppercase rounded-xl shadow-lg flex items-center gap-2 ${theme.bgMain}`}
          >
            <Printer size={16} /> Salvar / Imprimir
          </button>
        </div>

        <div className="max-w-4xl mx-auto font-sans">
          <h1
            className={`text-3xl font-black uppercase italic mb-1 ${theme.textMain}`}
          >
            Relatório Financeiro
          </h1>
          <h2 className="text-xl font-bold text-slate-500 mb-6">
            {currentPelada.name}
          </h2>

          <div className="bg-slate-50 p-6 rounded-2xl mb-8 border border-slate-200">
            <p className="text-sm mb-2">
              <strong className="uppercase text-slate-500 text-xs">
                Gerado em:
              </strong>{" "}
              {new Date().toLocaleDateString("pt-BR")} às{" "}
              {new Date().toLocaleTimeString("pt-BR")}
            </p>
            <p className="text-sm mb-2">
              <strong className="uppercase text-slate-500 text-xs">
                Saldo Atual em Caixa:
              </strong>{" "}
              <span className="text-emerald-600 font-black text-lg">
                R$ {financialStats.cash.toFixed(2)}
              </span>
            </p>
            <p className="text-sm mb-2">
              <strong className="uppercase text-slate-500 text-xs">
                Total de Pagamentos Recebidos:
              </strong>{" "}
              R${" "}
              {(currentPelada.paymentLog || [])
                .reduce(
                  (acc, log) =>
                    acc + (log.mode === "pay" ? Number(log.amount) : 0),
                  0
                )
                .toFixed(2)}
            </p>
            <p className="text-sm">
              <strong className="uppercase text-slate-500 text-xs">
                Total de Saídas (Despesas):
              </strong>{" "}
              <span className="text-red-600 font-bold">
                R$ {financialStats.out.toFixed(2)}
              </span>
            </p>
          </div>

          <h3 className="text-lg font-black uppercase text-slate-800 border-b-2 border-slate-100 pb-2 mb-4 mt-8">
            Transações (Caixa / Despesas)
          </h3>
          {!currentPelada.expenses || currentPelada.expenses.length === 0 ? (
            <p className="text-slate-400 italic text-sm mb-8">
              Nenhuma transação registada.
            </p>
          ) : (
            <table className="w-full text-left border-collapse mb-8 text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-500 uppercase text-[10px] tracking-wider">
                  <th className="p-3 border border-slate-200">Data</th>
                  <th className="p-3 border border-slate-200">Descrição</th>
                  <th className="p-3 border border-slate-200">Tipo</th>
                  <th className="p-3 border border-slate-200 text-right">
                    Valor
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentPelada.expenses.map((exp) => (
                  <tr key={exp.id}>
                    <td className="p-3 border border-slate-200 text-slate-400">
                      -
                    </td>
                    <td className="p-3 border border-slate-200 font-bold text-slate-700">
                      {exp.description}
                    </td>
                    <td className="p-3 border border-slate-200">
                      {exp.type === "in" ? "Entrada" : "Saída"}
                    </td>
                    <td
                      className={`p-3 border border-slate-200 text-right font-black ${
                        exp.type === "in" ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      R$ {Number(exp.value).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <h3 className="text-lg font-black uppercase text-slate-800 border-b-2 border-slate-100 pb-2 mb-4 mt-8">
            Extrato de Pagamentos dos Atletas
          </h3>
          {!currentPelada.paymentLog ||
          currentPelada.paymentLog.length === 0 ? (
            <p className="text-slate-400 italic text-sm mb-8">
              Nenhum pagamento registado no histórico.
            </p>
          ) : (
            <table className="w-full text-left border-collapse mb-8 text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-500 uppercase text-[10px] tracking-wider">
                  <th className="p-3 border border-slate-200">Data / Hora</th>
                  <th className="p-3 border border-slate-200">Atleta</th>
                  <th className="p-3 border border-slate-200">Operação</th>
                  <th className="p-3 border border-slate-200">Referente a</th>
                  <th className="p-3 border border-slate-200 text-right">
                    Valor
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentPelada.paymentLog.map((log) => (
                  <tr key={log.id}>
                    <td className="p-3 border border-slate-200 text-slate-500">
                      {log.date}
                    </td>
                    <td className="p-3 border border-slate-200 font-black text-slate-800 uppercase">
                      {log.playerName}
                    </td>
                    <td className="p-3 border border-slate-200 text-[10px] font-bold uppercase">
                      {log.mode === "pay"
                        ? "Recebimento"
                        : log.mode === "refund"
                        ? "Estorno"
                        : "Ajuste"}
                    </td>
                    <td className="p-3 border border-slate-200 text-slate-600">
                      {log.details}
                    </td>
                    <td
                      className={`p-3 border border-slate-200 text-right font-black ${
                        log.mode === "pay"
                          ? "text-emerald-600"
                          : log.mode === "refund"
                          ? "text-red-600"
                          : "text-slate-600"
                      }`}
                    >
                      R$ {Number(log.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-4 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className={`bg-white p-6 rounded-[2.5rem] border-b-4 shadow-sm ${theme.borderMain}`}
        >
          <p className="text-slate-400 text-[10px] font-black uppercase mb-1">
            Saldo Atual
          </p>
          <p className={`text-3xl font-black italic ${theme.textMain}`}>
            R$ {Number(financialStats.cash || 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border-b-4 border-b-red-400 shadow-sm">
          <p className="text-slate-400 text-[10px] font-black uppercase mb-1">
            Total Saídas
          </p>
          <p className="text-3xl font-black text-red-600 italic">
            R$ {Number(financialStats.out || 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border-b-4 border-b-orange-400 shadow-sm">
          <p className="text-slate-400 text-[10px] font-black uppercase mb-1">
            Pendências
          </p>
          <p className="text-3xl font-black text-orange-600 italic">
            R$ {Number(financialStats.pending || 0).toFixed(2)}
          </p>
        </div>
      </div>
      <section className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50/50">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveFinTab("caixa")}
              className={`text-xs font-black uppercase transition-all ${
                activeFinTab === "caixa"
                  ? theme.textSec + " border-b-2 " + theme.borderMain
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Caixa
            </button>
            <button
              onClick={() => setActiveFinTab("transactions")}
              className={`text-xs font-black uppercase transition-all ${
                activeFinTab === "transactions"
                  ? theme.textSec + " border-b-2 " + theme.borderMain
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Transações
            </button>
            <button
              onClick={() => setActiveFinTab("extrato")}
              className={`text-xs font-black uppercase transition-all ${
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
            className={`p-2 rounded-xl transition-all ${
              isEditingFees
                ? theme.bgSec + " text-white scale-110 rotate-90"
                : "bg-slate-100 text-slate-400"
            }`}
          >
            <Settings size={18} />
          </button>
        </div>

        {isEditingFees && (
          <div
            className={`p-6 border-b animate-in fade-in ${theme.bgLight} ${theme.borderLight}`}
          >
            <div
              className={`grid ${
                hasTwoAvulsos
                  ? "grid-cols-2 md:grid-cols-4"
                  : "grid-cols-2 md:grid-cols-3"
              } gap-3 mb-4`}
            >
              <div>
                <label className="text-[8px] font-black uppercase block mb-1">
                  Mensalidade
                </label>
                <input
                  type="number"
                  id="efMonthly"
                  className="w-full p-2 rounded-xl bg-white text-sm font-bold shadow-inner outline-none"
                  defaultValue={currentPelada?.monthlyFee}
                />
              </div>

              {hasTwoAvulsos ? (
                <>
                  <div>
                    <label className="text-[8px] font-black uppercase block mb-1">
                      Avulso 2H
                    </label>
                    <input
                      type="number"
                      id="efSession2h"
                      className="w-full p-2 rounded-xl bg-white text-sm font-bold shadow-inner outline-none"
                      defaultValue={currentPelada?.sessionFee2h}
                    />
                  </div>
                  <div>
                    <label className="text-[8px] font-black uppercase block mb-1">
                      Avulso 3H
                    </label>
                    <input
                      type="number"
                      id="efSession3h"
                      className="w-full p-2 rounded-xl bg-white text-sm font-bold shadow-inner outline-none"
                      defaultValue={currentPelada?.sessionFee3h}
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="text-[8px] font-black uppercase block mb-1">
                    Valor Avulso
                  </label>
                  <input
                    type="number"
                    id="efSession"
                    className="w-full p-2 rounded-xl bg-white text-sm font-bold shadow-inner outline-none"
                    defaultValue={
                      currentPelada?.sessionFee || currentPelada?.sessionFee2h
                    }
                  />
                </div>
              )}

              <div>
                <label className="text-[8px] font-black uppercase block mb-1">
                  Fundo Atual
                </label>
                <input
                  type="number"
                  id="efCash"
                  className="w-full p-2 rounded-xl bg-white text-sm font-bold shadow-inner outline-none"
                  defaultValue={currentPelada?.currentCash}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() =>
                  updateFees(
                    document.getElementById("efMonthly")?.value,
                    document.getElementById("efSession")?.value,
                    document.getElementById("efSession2h")?.value,
                    document.getElementById("efSession3h")?.value,
                    document.getElementById("efCash")?.value
                  )
                }
                className={`flex-1 py-3 rounded-xl text-white font-black uppercase text-[10px] shadow-md ${theme.bgSec}`}
              >
                Salvar Valores
              </button>

              <button
                onClick={() =>
                  showConfirm(
                    "Isto fará com que o aplicativo volte a cobrar a mensalidade de todos os mensalistas na próxima pelada. O histórico financeiro e o saldo NÃO serão apagados. Confirmar?",
                    async () => {
                      const prs = peladaPlayers.map((p) =>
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
                          { ...p, hasPlayedThisMonth: false }
                        )
                      );
                      await Promise.all(prs);
                      setIsEditingFees(false);
                      showAlert(
                        "Mês virado com sucesso! Saldo e Extrato mantidos intactos."
                      );
                    }
                  )
                }
                className="flex-1 py-3 rounded-xl bg-orange-500 text-white font-black uppercase text-[10px] flex items-center justify-center gap-1 shadow-md"
              >
                <Calendar size={12} /> Virar Mês
              </button>
            </div>
          </div>
        )}

        <div className="divide-y divide-slate-100">
          {activeFinTab === "caixa" &&
            peladaPlayers
              .filter((p) => Number(p.debt || 0) > 0 || p.hasPlayedThisMonth)
              .sort((a, b) => (Number(b.debt) || 0) - (Number(a.debt) || 0))
              .map((player) => (
                <div
                  key={player.id}
                  className="p-4 px-6 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`p-3 rounded-2xl ${
                        Number(player.debt || 0) === 0
                          ? "bg-emerald-100 text-emerald-600"
                          : "bg-red-50 text-red-400"
                      }`}
                    >
                      {Number(player.debt || 0) === 0 ? (
                        <CheckCircle2 size={24} />
                      ) : (
                        <XCircle size={24} />
                      )}
                    </div>
                    <div>
                      <h3 className="font-black text-sm uppercase italic text-slate-800">
                        {String(player.name || "")}
                      </h3>
                      <p className="text-[9px] font-black opacity-50 uppercase tracking-widest">
                        {String(player.type || "mensalista")} • DÍVIDA: R${" "}
                        {Number(player.debt || 0).toFixed(2)}
                      </p>
                      {player.debtDetails &&
                        player.debtDetails.length > 0 &&
                        Number(player.debt) > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1 max-w-[200px] md:max-w-xs">
                            {player.debtDetails.map((det, i) => (
                              <span
                                key={i}
                                className="text-[7.5px] font-black bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded uppercase"
                              >
                                {det}
                              </span>
                            ))}
                          </div>
                        )}
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      setPaymentModal({
                        isOpen: true,
                        player,
                        amount: player.debt || "",
                        mode: "pay",
                        selectedDetailIndices: [],
                      })
                    }
                    className={`px-5 py-2 rounded-2xl text-[10px] font-black ${theme.bgMain} text-white shadow-md active:scale-95 transition-transform`}
                  >
                    GERIR
                  </button>
                </div>
              ))}

          {activeFinTab === "transactions" && (
            <div className="p-6">
              <div className="flex gap-2 mb-4 p-1 bg-slate-100 rounded-2xl shadow-inner">
                <button
                  onClick={() => setNewExpense({ ...newExpense, type: "out" })}
                  className={`flex-1 py-2.5 rounded-xl font-black text-[10px] uppercase transition-all ${
                    newExpense.type === "out"
                      ? "bg-white shadow-sm text-red-600"
                      : "text-slate-400"
                  }`}
                >
                  Saída (Gasto)
                </button>
                <button
                  onClick={() => setNewExpense({ ...newExpense, type: "in" })}
                  className={`flex-1 py-2.5 rounded-xl font-black text-[10px] uppercase transition-all ${
                    newExpense.type === "in"
                      ? "bg-white shadow-sm text-emerald-600"
                      : "text-slate-400"
                  }`}
                >
                  Entrada (Rendimento)
                </button>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 mb-6">
                <input
                  type="text"
                  placeholder={
                    newExpense.type === "out"
                      ? "Descrição do Gasto"
                      : "Descrição da Entrada"
                  }
                  className="w-full sm:flex-1 p-3 bg-slate-50 rounded-xl outline-none font-medium border border-transparent focus:border-indigo-200 transition-all"
                  value={newExpense.description}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      description: e.target.value,
                    })
                  }
                />
                <div className="flex gap-2 w-full sm:w-auto">
                  <input
                    type="number"
                    placeholder="R$"
                    className="flex-1 sm:w-24 p-3 bg-slate-50 rounded-xl outline-none font-black border border-transparent focus:border-indigo-200 transition-all"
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
                    } text-white p-3 px-5 rounded-xl shadow-lg active:scale-90 transition-transform`}
                  >
                    <Plus />
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {(currentPelada.expenses || []).map((exp) => (
                  <div
                    key={exp.id}
                    className={`flex justify-between items-center p-4 bg-white rounded-2xl border ${
                      exp.type === "in"
                        ? "border-emerald-100"
                        : "border-red-100"
                    } shadow-sm animate-in slide-in-from-right-4 duration-300`}
                  >
                    <p className="font-black text-slate-700 italic text-xs uppercase">
                      {String(exp.description || "")}
                    </p>
                    <div className="flex items-center gap-4">
                      <span
                        className={`font-black italic ${
                          exp.type === "in"
                            ? "text-emerald-600"
                            : "text-red-600"
                        }`}
                      >
                        {exp.type === "in" ? "+" : "-"} R${" "}
                        {Number(exp.value || 0).toFixed(2)}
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
                        className="text-slate-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeFinTab === "extrato" && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Histórico de Recebimentos
                </p>
                <button
                  onClick={() => setShowReport(true)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[9px] font-black uppercase shadow-sm active:scale-95 transition-all ${theme.bgLight} ${theme.textSec}`}
                >
                  <Printer size={14} /> Gerar PDF
                </button>
              </div>

              {!currentPelada.paymentLog ||
              currentPelada.paymentLog.length === 0 ? (
                <div className="py-8 text-center text-slate-300 font-bold uppercase italic">
                  Nenhum pagamento recebido
                </div>
              ) : (
                <div className="space-y-3">
                  {currentPelada.paymentLog.map((log) => (
                    <div
                      key={log.id}
                      className="flex justify-between items-center p-4 bg-white rounded-2xl border border-slate-100 shadow-sm animate-in slide-in-from-right-4"
                    >
                      <div>
                        <p className="font-black text-slate-800 text-xs uppercase">
                          {log.playerName}
                        </p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">
                          {log.date} • {log.details}
                        </p>
                      </div>
                      <div className="flex flex-col items-end">
                        <span
                          className={`font-black italic ${
                            log.mode === "pay"
                              ? "text-emerald-600"
                              : log.mode === "refund"
                              ? "text-red-600"
                              : "text-slate-600"
                          }`}
                        >
                          {log.mode === "pay"
                            ? "+"
                            : log.mode === "refund"
                            ? "-"
                            : ""}{" "}
                          R$ {Number(log.amount).toFixed(2)}
                        </span>
                        <span
                          className={`text-[7px] font-black uppercase px-1.5 py-0.5 rounded mt-1 ${
                            log.mode === "pay"
                              ? "bg-emerald-50 text-emerald-500"
                              : log.mode === "refund"
                              ? "bg-red-50 text-red-500"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {log.mode === "pay"
                            ? "Recebido"
                            : log.mode === "refund"
                            ? "Estornado"
                            : "Ajuste"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Modal de Pagamento */}
      {paymentModal && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h2
              className={`text-xl font-black uppercase mb-1 italic ${theme.textMain}`}
            >
              Caixa
            </h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase mb-6 tracking-widest">
              {String(paymentModal.player?.name || "")}
            </p>

            <div className="flex gap-2 mb-6 p-1 bg-slate-100 rounded-2xl shadow-inner">
              {["pay", "refund", "edit"].map((m) => (
                <button
                  key={m}
                  onClick={() =>
                    setPaymentModal({
                      ...paymentModal,
                      mode: m,
                      amount: paymentModal.player?.debt || "",
                      selectedDetailIndices: [],
                    })
                  }
                  className={`flex-1 py-2.5 rounded-xl font-black text-[9px] uppercase transition-all ${
                    paymentModal.mode === m
                      ? theme.bgSec + " text-white shadow-md"
                      : "text-slate-400"
                  }`}
                >
                  {m === "pay"
                    ? "Receber"
                    : m === "refund"
                    ? "Estornar"
                    : "Ajustar"}
                </button>
              ))}
            </div>

            {paymentModal.mode === "pay" &&
              paymentModal.player?.debtDetails?.length > 0 &&
              Number(paymentModal.player.debt) > 0 && (
                <div className="mb-6 space-y-2">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center mb-3">
                    ⬇️ Selecione as Cobranças para Pagar ⬇️
                  </p>
                  {paymentModal.player.debtDetails.map((det, i) => {
                    let val = 0;
                    if (det.startsWith("Mensalidade"))
                      val = Number(currentPelada?.monthlyFee || 0);
                    else if (det.startsWith("Avulso 3H"))
                      val = Number(currentPelada?.sessionFee3h || 0);
                    else if (det.startsWith("Avulso 2H"))
                      val = Number(currentPelada?.sessionFee2h || 0);
                    else if (det.startsWith("Avulso"))
                      val = Number(
                        currentPelada?.sessionFee ||
                          currentPelada?.sessionFee2h ||
                          0
                      );
                    else return null;

                    const isSelected = (
                      paymentModal.selectedDetailIndices || []
                    ).includes(i);

                    return (
                      <div key={i} className="flex gap-2">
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
                                if (d.startsWith("Mensalidade"))
                                  newAmount += Number(
                                    currentPelada?.monthlyFee || 0
                                  );
                                else if (d.startsWith("Avulso 3H"))
                                  newAmount += Number(
                                    currentPelada?.sessionFee3h || 0
                                  );
                                else if (d.startsWith("Avulso 2H"))
                                  newAmount += Number(
                                    currentPelada?.sessionFee2h || 0
                                  );
                                else if (d.startsWith("Avulso"))
                                  newAmount += Number(
                                    currentPelada?.sessionFee ||
                                      currentPelada?.sessionFee2h ||
                                      0
                                  );
                              });
                            }
                            setPaymentModal({
                              ...paymentModal,
                              amount: newAmount,
                              selectedDetailIndices: newIndices,
                            });
                          }}
                          className={`flex-1 p-3 rounded-xl border-2 text-left flex justify-between items-center transition-all ${
                            isSelected
                              ? "border-indigo-400 bg-indigo-50 shadow-sm"
                              : "border-slate-100 bg-white hover:border-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-3">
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
                              {det}
                            </span>
                          </div>
                          <span className="text-xs font-black text-emerald-600">
                            R$ {val.toFixed(2)}
                          </span>
                        </button>
                        <button
                          onClick={() => handleForgiveCharge(i)}
                          className="w-12 flex items-center justify-center rounded-xl bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-500 transition-colors shadow-sm border border-red-100"
                          title="Isentar (Não vai pro extrato)"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

            <input
              type="number"
              className={`w-full p-4 rounded-2xl bg-slate-50 mb-6 text-center font-black text-2xl outline-none border-2 border-transparent ${theme.ring}`}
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
              className={`w-full py-4 rounded-2xl text-white font-black uppercase italic shadow-lg active:scale-95 transition-all ${theme.bgMain}`}
            >
              Confirmar Operação
            </button>

            {paymentModal.mode === "edit" && (
              <button
                onClick={handleForgiveAll}
                className="w-full mt-3 py-3 rounded-xl bg-red-50 text-red-500 font-black uppercase text-[10px] tracking-widest hover:bg-red-100 transition-colors border border-red-100"
              >
                🚫 Zerar Dívida Total (Isentar sem Extrato)
              </button>
            )}

            <button
              onClick={() => setPaymentModal(null)}
              className="w-full py-2 text-slate-400 font-bold text-[10px] uppercase mt-4 tracking-tighter transition-colors hover:text-slate-600"
            >
              Fechar Janela
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// RANKING & HISTÓRICO
// =========================================================================
const RankingAndHistoryTabs = ({ currentPelada, peladaPlayers, activeTab }) => {
  const { theme } = useContext(AppContext);
  const [rankingFilter, setRankingFilter] = useState("all");
  const [rankingSortBy, setRankingSortBy] = useState("wins"); // 'wins' ou 'pct'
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

      if (session.mode === "random") {
        if (session.randomStats) {
          Object.entries(session.randomStats).forEach(([pId, s]) => {
            if (stats[pId]) {
              stats[pId].wins += s.wins || 0;
              stats[pId].matches += s.matches || 0;
            }
          });
        }
      } else {
        (session.teams || []).forEach((team) => {
          (team.players || []).forEach((name) => {
            const p = peladaPlayers.find(
              (pl) => String(pl.name) === String(name)
            );
            if (p && stats[p.id]) {
              stats[p.id].wins += Number(team.wins) || 0;
              if ((session.confirmedIds || []).includes(p.id))
                stats[p.id].matches += Number(team.matches) || 1;
            }
          });
        });
      }
    });

    let finalArray = Object.values(stats).filter(
      (p) => p.matches >= rankingMinMatches
    );

    finalArray.sort((a, b) => {
      if (rankingSortBy === "pct") {
        const pctA = a.matches > 0 ? a.wins / a.matches : 0;
        const pctB = b.matches > 0 ? b.wins / b.matches : 0;
        if (pctB !== pctA) return pctB - pctA;
        return b.wins - a.wins;
      } else {
        if (b.wins !== a.wins) return b.wins - a.wins;
        const pctA = a.matches > 0 ? a.wins / a.matches : 0;
        const pctB = b.matches > 0 ? b.wins / b.matches : 0;
        return pctB - pctA;
      }
    });

    return finalArray;
  }, [
    currentPelada?.history,
    rankingFilter,
    peladaPlayers,
    rankingSortBy,
    rankingMinMatches,
  ]);

  if (activeTab === "ranking")
    return (
      <div className="space-y-6 mt-4 animate-in slide-in-from-bottom-5">
        <section
          className={`p-6 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden ${theme.bgMain}`}
        >
          <Trophy className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 rotate-12 pointer-events-none" />

          <h2 className="text-2xl font-black italic uppercase tracking-tighter relative z-10">
            Ranking Global
          </h2>

          <div className="relative z-10 mt-6 space-y-3">
            <select
              className="bg-white/20 text-xs font-black p-3 rounded-xl w-full border border-white/30 outline-none cursor-pointer focus:ring-2 focus:ring-white/50 transition-all"
              value={rankingFilter}
              onChange={(e) => setRankingFilter(e.target.value)}
            >
              <option value="all" className="text-slate-900">
                Histórico Completo
              </option>
              {availableMonths.map((m) => (
                <option key={m} value={m} className="text-slate-900">
                  {formatMonth(m)}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <button
                onClick={() => setRankingSortBy("wins")}
                className={`flex-1 p-2.5 rounded-xl text-[9px] font-black uppercase border transition-all ${
                  rankingSortBy === "wins"
                    ? "bg-white text-indigo-700 border-white shadow-sm"
                    : "bg-transparent text-white/70 border-white/30 hover:bg-white/10"
                }`}
              >
                🏆 Vitórias
              </button>
              <button
                onClick={() => setRankingSortBy("pct")}
                className={`flex-1 p-2.5 rounded-xl text-[9px] font-black uppercase border transition-all ${
                  rankingSortBy === "pct"
                    ? "bg-white text-indigo-700 border-white shadow-sm"
                    : "bg-transparent text-white/70 border-white/30 hover:bg-white/10"
                }`}
              >
                📊 % Aproveit.
              </button>
            </div>

            <div className="flex items-center justify-between bg-white/10 p-2.5 px-4 rounded-xl border border-white/20">
              <span className="text-[9px] font-black uppercase text-white/90">
                Mín. Partidas:
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    setRankingMinMatches(Math.max(0, rankingMinMatches - 1))
                  }
                  className="w-6 h-6 flex items-center justify-center rounded-full bg-white/20 font-black hover:bg-white/30 transition-colors"
                >
                  -
                </button>
                <span className="font-black text-sm w-4 text-center">
                  {rankingMinMatches}
                </span>
                <button
                  onClick={() => setRankingMinMatches(rankingMinMatches + 1)}
                  className="w-6 h-6 flex items-center justify-center rounded-full bg-white/20 font-black hover:bg-white/30 transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="space-y-3 px-2">
          {processedRanking.length === 0 ? (
            <div className="text-center py-10 text-slate-400 font-bold italic uppercase text-xs">
              Nenhum jogador atingiu os critérios.
            </div>
          ) : (
            processedRanking.map((atleta, idx) => (
              <div
                key={atleta.id}
                className={`bg-white p-4 rounded-3xl border border-slate-200 flex items-center justify-between shadow-sm ${
                  idx === 0 ? "border-yellow-400 ring-4 ring-yellow-400/5" : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black italic text-lg ${
                      idx === 0
                        ? "bg-yellow-400 text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="font-black text-sm uppercase italic text-slate-800 leading-none">
                      {atleta.name}
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic">
                      {atleta.matches} Partidas
                    </p>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <div className="flex items-center gap-1">
                    {rankingSortBy === "wins" ? (
                      <TrendingUp size={14} className="text-emerald-500" />
                    ) : (
                      <Award size={14} className="text-blue-500" />
                    )}
                    <span
                      className={`text-xl font-black italic tracking-tighter ${
                        rankingSortBy === "wins"
                          ? "text-emerald-600"
                          : "text-blue-600"
                      }`}
                    >
                      {rankingSortBy === "wins"
                        ? `${atleta.wins} V`
                        : `${
                            atleta.matches > 0
                              ? Math.round((atleta.wins / atleta.matches) * 100)
                              : 0
                          }%`}
                    </span>
                  </div>
                  <span
                    className={`text-[9px] font-bold uppercase mt-1 px-2 py-0.5 rounded-md ${theme.bgLight} ${theme.textSec}`}
                  >
                    {rankingSortBy === "wins"
                      ? `${
                          atleta.matches > 0
                            ? Math.round((atleta.wins / atleta.matches) * 100)
                            : 0
                        }% Aproveitamento`
                      : `${atleta.wins} Vitórias`}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );

  return (
    <div className="space-y-6 mt-4 animate-in slide-in-from-bottom-4">
      <div className="px-4 flex justify-between items-center">
        <h2 className="text-xl font-black italic uppercase tracking-tighter text-slate-800">
          Sessões Passadas
        </h2>
        <HistoryIcon className="text-slate-200" />
      </div>
      {currentPelada.history?.length === 0 ? (
        <div className="py-24 text-center text-slate-300 font-black uppercase italic tracking-widest">
          Sem Histórico
        </div>
      ) : (
        currentPelada.history?.map((item) => (
          <section
            key={item.id}
            className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden mb-4"
          >
            <div
              className={`p-5 text-white flex justify-between items-center ${theme.bgMain}`}
            >
              <div className="flex items-center gap-3">
                <Award className="text-yellow-400" />
                <span className="font-black italic uppercase text-sm tracking-widest">
                  {String(item.date || "")}
                </span>
              </div>
              <span className="text-[8px] font-black uppercase bg-white/20 px-3 py-1 rounded-full">
                {(item.confirmedIds || []).length} Craques
              </span>
            </div>
            <div className="p-4 bg-slate-50/50">
              {item.mode === "random" ? (
                <div className="text-center text-slate-500 font-bold uppercase text-xs py-4 flex flex-col items-center">
                  <Zap size={24} className="text-yellow-400 mb-2" />
                  Lançamento Rápido (Modo Aleatório)
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {(item.teams || []).map((t, idx) => (
                    <div
                      key={idx}
                      className="text-center bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center"
                    >
                      <p className="text-[9px] font-black text-slate-400 uppercase mb-1 italic">
                        Time {idx + 1}
                      </p>
                      <p
                        className={`text-2xl font-black italic tracking-tighter ${theme.textMain}`}
                      >
                        {Number(t.wins || 0)}{" "}
                        <span className="text-xs opacity-30 font-bold">
                          / {Number(t.matches || 1)}
                        </span>
                      </p>
                      <span
                        className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase inline-block mb-3 ${
                          Number(t.wins) / (Number(t.matches) || 1) >= 0.5
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {Math.round(
                          (Number(t.wins) / (Number(t.matches) || 1)) * 100
                        )}
                        %
                      </span>

                      <div className="flex flex-wrap justify-center gap-1 border-t border-slate-50 pt-2 w-full mt-auto">
                        {(t.players || []).map((playerName, pIdx) => (
                          <span
                            key={pIdx}
                            className="text-[8px] font-bold px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded uppercase"
                          >
                            {playerName.split(" ")[0]}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        ))
      )}
    </div>
  );
};

// =========================================================================
// SCREENS PRINCIPAIS & APP
// =========================================================================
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
  } = useContext(AppContext);

  const isOwner = currentPelada?.ownerId === user?.uid;
  const isAdmin = isOwner || (currentPelada?.admins || []).includes(user?.uid);
  const currentSport = String(currentPelada?.sport || "futebol");
  const isRandomMode = currentPelada?.drawMode === "random";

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
    if (activeTab === "financeiro" && !isAdmin) setActiveTab("jogadores");
  }, [isAdmin, activeTab]);

  const copyCode = (code) => {
    if (code) {
      navigator.clipboard.writeText(code);
      showAlert("Código copiado!");
    }
  };

  const navTabs = [
    { id: "jogadores", icon: Users },
    { id: "times", icon: isRandomMode ? Zap : Shuffle },
    { id: "financeiro", icon: DollarSign, reqAdmin: true },
    { id: "ranking", icon: Trophy },
    { id: "historico", icon: HistoryIcon },
  ].filter((tab) => !tab.reqAdmin || isAdmin);

  return (
    <div className="min-h-screen bg-slate-50 pb-28 font-sans">
      <header
        className={`text-white p-6 sticky top-0 z-20 shadow-xl ${theme.bgMain} transition-all duration-500`}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => setView("pelada-list")}
            className="p-2 bg-white/10 rounded-xl active:scale-90 transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="text-center">
            <div className="flex items-center gap-2 justify-center">
              <h1 className="text-lg font-black italic uppercase tracking-tighter">
                {String(currentPelada?.name || "Grupo")}
              </h1>
              <button
                onClick={() => setIsSportSettingsOpen(true)}
                className="p-1.5 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
              >
                <Settings size={16} />
              </button>
            </div>
            <span
              className={`px-3 py-0.5 rounded-full text-[8px] font-black uppercase mt-1 tracking-widest italic ${theme.badge}`}
            >
              {currentSport}
            </span>
          </div>
          <div className="w-10"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 animate-in fade-in duration-500">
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
        {(activeTab === "ranking" || activeTab === "historico") && (
          <RankingAndHistoryTabs
            currentPelada={currentPelada}
            peladaPlayers={peladaPlayers}
            activeTab={activeTab}
          />
        )}
      </main>

      {/* Modal de Configurações Globais da Pelada */}
      {isSportSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in zoom-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black italic uppercase tracking-widest text-slate-800">
                Definições
              </h3>
              <button
                onClick={() => setIsSportSettingsOpen(false)}
                className="text-slate-300 hover:text-slate-500 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-slate-50 p-6 rounded-[2rem] text-center mb-6 shadow-inner border border-slate-100">
              <p className="text-[10px] font-black uppercase mb-2 text-slate-400 tracking-widest">
                Código Público (S/ Finanças)
              </p>
              <div className="bg-white p-4 rounded-xl flex justify-between items-center shadow-sm">
                <span
                  className={`font-black text-2xl tracking-[0.2em] ${theme.textMain}`}
                >
                  {String(currentPelada?.inviteCode || "")}
                </span>
                <button
                  onClick={() => copyCode(currentPelada?.inviteCode)}
                  className={`p-3 rounded-lg transition-colors ${theme.bgLight} ${theme.textSec} hover:bg-slate-100`}
                >
                  <Copy size={18} />
                </button>
              </div>

              {isAdmin && (
                <>
                  <p className="text-[10px] font-black uppercase mb-2 text-slate-400 tracking-widest mt-6 flex items-center justify-center gap-1">
                    <Lock size={12} /> Código Admin (Total)
                  </p>
                  <div className="bg-indigo-50 p-4 rounded-xl flex justify-between items-center shadow-sm border border-indigo-100">
                    <span
                      className={`font-black text-2xl tracking-[0.2em] text-indigo-700`}
                    >
                      {String(currentPelada?.adminCode || "GERANDO...")}
                    </span>
                    <button
                      onClick={() => copyCode(currentPelada?.adminCode)}
                      className={`p-3 rounded-lg transition-colors bg-white text-indigo-600 hover:bg-slate-100`}
                    >
                      <Copy size={18} />
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl mb-4 shadow-sm border border-slate-100">
              <span className="text-sm font-bold text-slate-700">
                Ver Notas
              </span>
              <button
                onClick={() => setShowRatings(!showRatings)}
                className={`w-12 h-6 rounded-full relative transition-all ${
                  showRatings ? theme.bgSec : "bg-slate-300"
                }`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${
                    showRatings ? "left-7" : "left-1"
                  }`}
                ></div>
              </button>
            </div>

            <div className="mb-6">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-2 px-2 tracking-tighter italic">
                Formato do Jogo
              </p>
              <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl shadow-inner">
                {[
                  { id: "balanced", label: "⚖️ Equilibrado" },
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
                    className={`flex-1 py-2.5 rounded-xl font-black text-[9px] uppercase transition-all ${
                      (currentPelada.drawMode || "balanced") === s.id
                        ? "bg-white shadow-sm text-indigo-600 scale-105"
                        : "text-slate-400"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {isOwner && (
              <>
                <div className="mb-6">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2 px-2 tracking-tighter italic">
                    Trocar Modalidade
                  </p>
                  <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl shadow-inner">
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
                        className={`flex-1 py-2.5 rounded-xl font-black text-[10px] uppercase transition-all ${
                          currentSport === s
                            ? "bg-white shadow-sm text-indigo-600 scale-105"
                            : "text-slate-400"
                        }`}
                      >
                        {s === "futebol" ? "⚽ Fut" : "🏐 Vôlei"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-6 border-t border-slate-100 pt-6">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-3 px-2 tracking-tighter italic flex items-center gap-1">
                    <Lock size={12} /> Segurança e Acessos
                  </p>
                  <div className="space-y-2">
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
                      className="w-full py-3 bg-slate-100 text-slate-600 rounded-xl font-black text-[10px] uppercase transition-all hover:bg-slate-200"
                    >
                      🔄 Gerar Novos Códigos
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
                      className="w-full py-3 bg-red-50 text-red-500 rounded-xl font-black text-[10px] uppercase transition-all hover:bg-red-100"
                    >
                      🚫 Revogar Acesso de Todos
                    </button>

                    <button
                      onClick={() => deleteGroup(currentPelada.id)}
                      className="w-full py-3 bg-red-600 text-white rounded-xl font-black text-[10px] uppercase transition-all hover:bg-red-700 shadow-md mt-4"
                    >
                      🗑️ Excluir Grupo Permanentemente
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              onClick={() => setIsSportSettingsOpen(false)}
              className={`w-full py-4 mt-6 rounded-xl text-white font-black uppercase text-xs shadow-lg active:scale-95 transition-transform ${theme.bgMain}`}
            >
              Fechar Menu
            </button>
          </div>
        </div>
      )}

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md border border-slate-200 p-2 flex justify-around items-center shadow-2xl z-[20] rounded-full w-[94%] max-w-md border-t-4 border-t-white">
        {navTabs.map((tab) => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-3 rounded-full transition-all duration-300 ${
                activeTab === tab.id
                  ? `${theme.bgMain} text-white shadow-lg scale-110 -translate-y-1`
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <IconComponent size={22} />
            </button>
          );
        })}
      </nav>
    </div>
  );
};

// =========================================================================
// ENTRY POINT / APLICATIVO RAIZ
// =========================================================================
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
    monthlyFee: "",
    sessionFee: "",
    sessionFee2h: "",
    sessionFee3h: "",
    currentCash: "0",
    sport: "futebol",
    drawMode: "balanced",
    hasTwoAvulsos: false,
  });

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [masterCodeInput, setMasterCodeInput] = useState("");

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
    const isF = String(currentPelada?.sport || "futebol") === "futebol";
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
      ring: isF
        ? "focus-within:border-emerald-200"
        : "focus-within:border-indigo-200",
    };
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
      if (masterCodeInput.trim().toUpperCase() !== APP_MASTER_CODE) {
        setAuthError("Código de liberação incorreto!");
        return;
      }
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
        <Loader2 size={64} className="animate-spin text-yellow-400 mb-6" />
        <h1 className="text-2xl font-black italic uppercase tracking-widest">
          Carregando...
        </h1>
      </div>
    );

  if (!user)
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl p-8 border-t-8 border-indigo-600 text-center scale-in-center">
          <Trophy
            size={56}
            className="text-yellow-400 mx-auto mb-4 animate-bounce"
          />
          <h1 className="text-2xl font-black uppercase italic mb-8 tracking-tighter text-slate-800 text-center">
            Pelada Manager
          </h1>
          {authError && (
            <p className="text-red-500 text-xs font-bold mb-4 bg-red-50 p-2 rounded-lg">
              {authError}
            </p>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {isRegisterMode && (
              <div className="bg-indigo-50 p-4 rounded-2xl border-2 border-indigo-100 mb-2 animate-in fade-in">
                <p className="text-[10px] font-black text-indigo-800 uppercase tracking-widest mb-2 flex items-center justify-center gap-1">
                  <Lock size={12} /> Código de Liberação
                </p>
                <input
                  type="text"
                  required
                  className="w-full p-3 rounded-xl bg-white outline-none font-black text-center text-indigo-700 border border-indigo-200 focus:border-indigo-400 transition-all uppercase placeholder:opacity-50"
                  value={masterCodeInput}
                  onChange={(e) =>
                    setMasterCodeInput(e.target.value.toUpperCase())
                  }
                  placeholder="Ex: BOLA10"
                />
              </div>
            )}

            <input
              type="email"
              required
              className="w-full p-4 rounded-2xl bg-slate-50 outline-none font-bold border-2 border-slate-100 focus:border-indigo-400 transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail"
            />
            <input
              type="password"
              required
              className="w-full p-4 rounded-2xl bg-slate-50 outline-none font-bold border-2 border-slate-100 focus:border-indigo-400 transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha"
            />

            <button className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase italic shadow-xl active:scale-95 transition-all">
              {isRegisterMode ? "Criar Minha Conta" : "Entrar no App"}
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-4">
            <button
              onClick={() => {
                setIsRegisterMode(!isRegisterMode);
                setAuthError("");
              }}
              className="text-xs font-black text-slate-500 uppercase hover:text-indigo-600 transition-colors"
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
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-colors"
              >
                Esqueci-me da senha
              </button>
            )}
          </div>
        </div>
      </div>
    );

  return (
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
        isVolley: String(currentPelada?.sport || "futebol") === "volei",
      }}
    >
      {alertModal.isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/80 p-6 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 text-center shadow-2xl animate-in zoom-in duration-200">
            <h2
              className={`text-xl font-black uppercase mb-4 italic ${theme.textMain}`}
            >
              Aviso
            </h2>
            <p className="mb-8 font-medium text-slate-600">
              {alertModal.message}
            </p>
            <button
              onClick={() => setAlertModal({ isOpen: false, message: "" })}
              className={`w-full py-4 text-white rounded-2xl font-black uppercase shadow-lg ${theme.bgSec}`}
            >
              Entendido
            </button>
          </div>
        </div>
      )}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/80 p-6 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 text-center shadow-2xl animate-in zoom-in duration-200">
            <AlertTriangle
              className="mx-auto text-orange-500 mb-4 animate-pulse"
              size={56}
            />
            <h2 className="font-black uppercase mb-4 italic text-slate-800">
              Confirmar?
            </h2>
            <p className="mb-8 font-medium text-slate-600 leading-relaxed">
              {confirmModal.message}
            </p>
            <div className="flex gap-4">
              <button
                onClick={() =>
                  setConfirmModal({
                    isOpen: false,
                    message: "",
                    onConfirm: null,
                  })
                }
                className="flex-1 py-4 bg-slate-100 rounded-2xl font-black text-slate-400 uppercase text-xs"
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
                className={`flex-1 py-4 text-white rounded-2xl font-black uppercase text-xs shadow-lg ${theme.bgSec}`}
              >
                Sim, Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CRIAÇÃO DE GRUPO */}
      {isNewPeladaModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-300 max-h-[90vh] overflow-y-auto">
            <h2 className="font-black italic uppercase mb-6 text-slate-800 text-xl">
              Novo Grupo
            </h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Nome do Grupo"
                className="w-full p-4 rounded-2xl bg-slate-50 outline-none font-bold border-2 border-slate-100 focus:border-indigo-400 transition-all"
                value={newPeladaData.name}
                onChange={(e) =>
                  setNewPeladaData({ ...newPeladaData, name: e.target.value })
                }
              />

              <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
                {["futebol", "volei"].map((s) => (
                  <button
                    key={s}
                    onClick={() =>
                      setNewPeladaData({ ...newPeladaData, sport: s })
                    }
                    className={`flex-1 py-3 rounded-xl font-black uppercase text-[10px] transition-all ${
                      newPeladaData.sport === s
                        ? "bg-white shadow-sm text-indigo-600 scale-105"
                        : "text-slate-400"
                    }`}
                  >
                    {s === "futebol" ? "⚽ Fut" : "🏐 Vôlei"}
                  </button>
                ))}
              </div>

              <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
                {[
                  { id: "balanced", label: "⚖️ Sorteio Justo" },
                  { id: "random", label: "🎲 Aleatório (Sem Times)" },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() =>
                      setNewPeladaData({ ...newPeladaData, drawMode: m.id })
                    }
                    className={`flex-1 py-3 rounded-xl font-black uppercase text-[9px] transition-all ${
                      newPeladaData.drawMode === m.id
                        ? "bg-white shadow-sm text-indigo-600 scale-105"
                        : "text-slate-400"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-black uppercase text-slate-500">
                    Usar 2 Tipos de Avulso? (Ex: 2H e 3H)
                  </span>
                  <button
                    onClick={() =>
                      setNewPeladaData({
                        ...newPeladaData,
                        hasTwoAvulsos: !newPeladaData.hasTwoAvulsos,
                      })
                    }
                    className={`w-12 h-6 rounded-full relative transition-all ${
                      newPeladaData.hasTwoAvulsos
                        ? "bg-indigo-500"
                        : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${
                        newPeladaData.hasTwoAvulsos ? "left-7" : "left-1"
                      }`}
                    ></div>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[8px] font-black uppercase text-slate-400 block mb-1">
                      Mensalidade (R$)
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
                      className="w-full p-2.5 rounded-xl bg-white outline-none font-bold text-sm shadow-sm"
                    />
                  </div>

                  {!newPeladaData.hasTwoAvulsos ? (
                    <div>
                      <label className="text-[8px] font-black uppercase text-slate-400 block mb-1">
                        Valor Avulso (R$)
                      </label>
                      <input
                        type="number"
                        placeholder="Ex: 20"
                        value={newPeladaData.sessionFee}
                        onChange={(e) =>
                          setNewPeladaData({
                            ...newPeladaData,
                            sessionFee: e.target.value,
                          })
                        }
                        className="w-full p-2.5 rounded-xl bg-white outline-none font-bold text-sm shadow-sm"
                      />
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="text-[8px] font-black uppercase text-slate-400 block mb-1">
                          Avulso 2H (R$)
                        </label>
                        <input
                          type="number"
                          placeholder="Ex: 20"
                          value={newPeladaData.sessionFee2h}
                          onChange={(e) =>
                            setNewPeladaData({
                              ...newPeladaData,
                              sessionFee2h: e.target.value,
                            })
                          }
                          className="w-full p-2.5 rounded-xl bg-white outline-none font-bold text-sm shadow-sm"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[8px] font-black uppercase text-slate-400 block mb-1">
                          Avulso 3H (R$)
                        </label>
                        <input
                          type="number"
                          placeholder="Ex: 30"
                          value={newPeladaData.sessionFee3h}
                          onChange={(e) =>
                            setNewPeladaData({
                              ...newPeladaData,
                              sessionFee3h: e.target.value,
                            })
                          }
                          className="w-full p-2.5 rounded-xl bg-white outline-none font-bold text-sm shadow-sm"
                        />
                      </div>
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
                    monthlyFee: "",
                    sessionFee: "",
                    sessionFee2h: "",
                    sessionFee3h: "",
                    currentCash: "0",
                    sport: "futebol",
                    drawMode: "balanced",
                    hasTwoAvulsos: false,
                  });
                }}
                className={`w-full py-4 text-white rounded-2xl font-black uppercase italic shadow-lg mt-4 bg-indigo-600`}
              >
                Criar Grupo Agora
              </button>
              <button
                onClick={() => setIsNewPeladaModalOpen(false)}
                className="w-full py-2 text-slate-400 font-bold uppercase text-[10px] mt-2"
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
            className={`p-6 text-white shadow-xl flex justify-between items-center sticky top-0 z-10 bg-indigo-700`}
          >
            <div className="w-10"></div>
            <h1 className="font-black italic uppercase tracking-tight">
              Pelada Manager
            </h1>
            <button
              onClick={() => signOut(auth)}
              className="bg-white/10 p-2 rounded-xl hover:bg-white/20 transition-all"
            >
              <LogIn className="rotate-180" size={20} />
            </button>
          </header>
          <main className="max-w-2xl mx-auto p-4">
            <div
              className={`p-6 rounded-[2rem] border-2 border-dashed mt-6 mb-8 text-center flex flex-col items-center bg-indigo-50 border-indigo-200`}
            >
              <Share2 className={`mb-2 text-indigo-400`} size={32} />
              <h3
                className={`font-black uppercase italic mb-4 text-indigo-700`}
              >
                Entrar com Código
              </h3>
              <div className="flex gap-2 w-full">
                <input
                  type="text"
                  placeholder="A1B2C3"
                  className="flex-1 p-4 rounded-2xl bg-white border border-slate-200 text-center font-black uppercase outline-none focus:ring-2 focus:ring-indigo-400 transition-all"
                  maxLength={6}
                  value={inviteCodeInput}
                  onChange={(e) =>
                    setInviteCodeInput(e.target.value.toUpperCase())
                  }
                />
                <button
                  onClick={handleJoinGroup}
                  className={`text-white px-8 rounded-2xl font-black uppercase shadow-lg bg-indigo-600`}
                >
                  Entrar
                </button>
              </div>
            </div>
            <div className="flex justify-between items-center mb-6 px-2">
              <h2 className="font-black italic uppercase text-slate-800">
                Grupos Registados
              </h2>
              <button
                onClick={() => setIsNewPeladaModalOpen(true)}
                className={`text-white p-4 rounded-3xl shadow-xl hover:scale-105 active:scale-95 transition-all bg-indigo-600`}
              >
                <Plus size={24} />
              </button>
            </div>
            <div className="space-y-4">
              {peladas.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setSelectedPeladaId(p.id);
                    setView("manage");
                  }}
                  className={`bg-white p-6 rounded-[2.5rem] shadow-sm border flex items-center justify-between cursor-pointer hover:border-slate-300 transition-colors border-slate-200`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`p-4 rounded-2xl shadow-inner ${
                        String(p.sport || "futebol") === "volei"
                          ? "bg-indigo-50 text-indigo-600"
                          : "bg-emerald-50 text-emerald-600"
                      }`}
                    >
                      {String(p.sport || "futebol") === "volei" ? (
                        <Volleyball size={24} />
                      ) : (
                        <SoccerBall size={24} />
                      )}
                    </div>
                    <div>
                      <h3 className="font-black uppercase italic text-slate-800">
                        {String(p.name || "")}
                      </h3>
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mt-1 italic">
                        {(p.members || []).length} Membros Inscritos
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="text-slate-300" />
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
    </AppContext.Provider>
  );
}
