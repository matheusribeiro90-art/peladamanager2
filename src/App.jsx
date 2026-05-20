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
  Eye,
  EyeOff,
  UserCheck,
  History,
  Play,
  CheckSquare,
  Square,
  Award,
  TrendingUp,
  Filter,
  Circle,
  AlertTriangle,
  Loader2,
  Lock,
  Share2,
  Copy,
  LogIn,
  RotateCcw,
  ArrowLeftRight,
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
} from "firebase/firestore";

// =========================================================================
// CONFIGURAÇÃO FIREBASE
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

const AppContext = createContext({});

// =========================================================================
// COMPONENTE: JOGADORES
// =========================================================================
const PlayersTab = ({ currentPelada, peladaPlayers }) => {
  const { db, appId, showConfirm, showRatings, theme, isVolley } =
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
    const pToSave = editingPlayerId
      ? { ...newPlayer, id: editingPlayerId, peladaId: currentPelada.id }
      : {
          ...newPlayer,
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
          <button
            onClick={() => {
              setEditingPlayerId(null);
              setIsPlayerFormOpen(true);
            }}
            className={`text-white p-3 rounded-2xl shadow-lg active:scale-95 transition-all ${theme.bgMain}`}
          >
            <Plus size={20} />
          </button>
        </div>
      </div>
      <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
        <div className="divide-y divide-slate-100">
          {peladaPlayers.length === 0 && (
            <div className="py-20 text-center text-slate-300">
              <Users size={48} className="mx-auto mb-4 opacity-50" />
              <p className="font-bold uppercase italic">Vazio</p>
            </div>
          )}
          {[...peladaPlayers]
            .sort((a, b) =>
              a.isPlayingToday === b.isPlayingToday
                ? String(a.name || "").localeCompare(String(b.name || ""))
                : a.isPlayingToday
                ? -1
                : 1
            )
            .map((player) => (
              <div
                key={player.id}
                className={`p-4 px-5 flex items-center justify-between transition-all ${
                  player.isPlayingToday === false ? "opacity-50 grayscale" : ""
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
                    {String(player.name || "?")[0]}
                    {player.admStatus !== "comum" && (
                      <div
                        className={`absolute -top-2 -left-2 text-white w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${theme.bgSec}`}
                      >
                        <Crown size={10} />
                      </div>
                    )}
                    {player.isSpecial && (
                      <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                        <CircleDot size={10} />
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
                      {String(player.name || "")}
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
                      {showRatings && (
                        <div className="flex gap-1">
                          {Array.from({
                            length: Number(player.rating || 1),
                          }).map((_, i) => (
                            <div
                              key={i}
                              className="w-1 h-1 bg-yellow-400 rounded-full"
                            ></div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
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
              </div>
            ))}
        </div>
      </section>
      {isPlayerFormOpen && (
        <div className="fixed inset-0 z-[110] flex items-end md:items-center justify-center bg-slate-900/80 backdrop-blur-sm p-0 md:p-6">
          <div className="bg-white w-full max-w-xl md:rounded-[2.5rem] rounded-t-[2.5rem] shadow-2xl p-8 animate-in slide-in-from-bottom-10">
            <div className="flex justify-between items-center mb-6">
              <h2
                className={`text-xl font-black italic uppercase ${theme.textMain}`}
              >
                {editingPlayerId ? "Editar" : "Novo Atleta"}
              </h2>
              <button
                onClick={() => setIsPlayerFormOpen(false)}
                className="p-2 bg-slate-100 rounded-full"
              >
                <X size={20} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Nome Completo"
                className={`w-full px-5 py-3 rounded-2xl bg-slate-50 outline-none font-bold ${theme.ring} border-2 border-transparent transition-all`}
                value={newPlayer.name}
                onChange={(e) =>
                  setNewPlayer({ ...newPlayer, name: e.target.value })
                }
              />
              <div className="flex gap-3">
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
              <div className="md:col-span-2 flex gap-2 p-1 bg-slate-100 rounded-2xl">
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
              <div className="md:col-span-2 flex gap-2 p-1 bg-slate-100 rounded-2xl">
                <button
                  onClick={() =>
                    setNewPlayer({ ...newPlayer, type: "mensalista" })
                  }
                  className={`flex-1 py-2.5 rounded-xl font-black text-[10px] uppercase transition-all ${
                    newPlayer.type === "mensalista"
                      ? `bg-white shadow-sm ${theme.textSec}`
                      : "text-slate-400"
                  }`}
                >
                  Mensalista
                </button>
                <button
                  onClick={() => setNewPlayer({ ...newPlayer, type: "avulso" })}
                  className={`flex-1 py-2.5 rounded-xl font-black text-[10px] uppercase transition-all ${
                    newPlayer.type === "avulso"
                      ? "bg-white text-orange-600 shadow-sm"
                      : "text-slate-400"
                  }`}
                >
                  Avulso
                </button>
              </div>
              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl md:col-span-2">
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
              <div className="md:col-span-2 text-center py-2">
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
// COMPONENTE: EQUIPAS E SORTEIO (AGORA COMPACTO E COM UNDO)
// =========================================================================
const TeamsTab = ({ currentPelada, peladaPlayers, setActiveTab }) => {
  const { db, appId, showAlert, showConfirm, theme, showRatings } =
    useContext(AppContext);
  const [playersPerTeam, setPlayersPerTeam] = useState(6);
  const [generatedTeams, setGeneratedTeams] = useState([]);
  const [teamWins, setTeamWins] = useState({});
  const [teamMatches, setTeamMatches] = useState({});
  const [isMatchActive, setIsMatchActive] = useState(false);
  const [leftoverPlayers, setLeftoverPlayers] = useState([]);
  const [presenceConfirmMode, setPresenceConfirmMode] = useState(false);
  const [confirmedPlayers, setConfirmedPlayers] = useState([]);

  const [selectedForSwap, setSelectedForSwap] = useState(null);
  const [swapHistory, setSwapHistory] = useState([]); // NOVA MEMÓRIA PARA DESFAZER

  useEffect(() => {
    if (currentPelada?.activeMatch) {
      const am = currentPelada.activeMatch;
      try {
        const parsedTeams =
          typeof am.generatedTeams === "string"
            ? JSON.parse(am.generatedTeams)
            : am.generatedTeams || [];
        setGeneratedTeams(parsedTeams);
        const parsedLeftovers =
          typeof am.leftoverPlayers === "string"
            ? JSON.parse(am.leftoverPlayers)
            : am.leftoverPlayers || [];
        setLeftoverPlayers(parsedLeftovers);
      } catch (e) {
        setGeneratedTeams([]);
        setLeftoverPlayers([]);
      }
      setTeamWins(am.teamWins || {});
      setTeamMatches(am.teamMatches || {});
      setIsMatchActive(true);
    } else {
      setIsMatchActive(false);
      setGeneratedTeams([]);
      setLeftoverPlayers([]);
      setSwapHistory([]);
    }
  }, [currentPelada?.activeMatch]);

  const activePlayers = peladaPlayers.filter((p) => p.isPlayingToday !== false);

  const syncMatchToCloud = async (wins, mtch, teams, leftovers) => {
    const teamsToStore = teams || generatedTeams;
    const leftoversToStore = leftovers || leftoverPlayers;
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
          activeMatch: {
            generatedTeams: JSON.stringify(teamsToStore),
            leftoverPlayers: JSON.stringify(leftoversToStore),
            teamWins: wins || teamWins,
            teamMatches: mtch || teamMatches,
            lastUpdate: Date.now(),
          },
        }
      );
    } catch (err) {
      console.error(err);
    }
  };

  const generateTeams = () => {
    if (activePlayers.length < 2) {
      showAlert(`Precisas de pelo menos 2 atletas.`);
      return;
    }

    let bestTeams = [],
      minPenalty = Infinity;

    for (let i = 0; i < 15000; i++) {
      let pool = [...activePlayers].sort(() => Math.random() - 0.5);
      let currentTeams = [];

      while (pool.length > 0) {
        currentTeams.push(pool.splice(0, playersPerTeam));
      }

      let totalSkills = [],
        starCounts = [],
        womenCounts = [],
        specCounts = [];

      currentTeams.forEach((team) => {
        let skill = 0,
          stars = 0,
          women = 0,
          specs = 0;
        team.forEach((p) => {
          skill += Number(p.rating || 3);
          if (p.rating >= 5) stars++;
          if (p.gender === "F") women++;
          if (p.isSpecial) specs++;
        });

        let normalizedSkill = (skill / team.length) * playersPerTeam;

        totalSkills.push(normalizedSkill);
        starCounts.push(stars);
        womenCounts.push(women);
        specCounts.push(specs);
      });

      const skillDiff = Math.max(...totalSkills) - Math.min(...totalSkills);
      const starsDiff = Math.max(...starCounts) - Math.min(...starCounts);
      const womenDiff = Math.max(...womenCounts) - Math.min(...womenCounts);
      const specDiff = Math.max(...specCounts) - Math.min(...specCounts);

      const penalty =
        starsDiff * 1000000 +
        womenDiff * 500000 +
        specDiff * 100000 +
        skillDiff * 500;

      if (penalty < minPenalty) {
        minPenalty = penalty;
        bestTeams = currentTeams;
      }

      if (penalty === 0) break;
    }

    setGeneratedTeams(bestTeams);
    setLeftoverPlayers([]);
    const initialWins = {},
      initialMatches = {};
    bestTeams.forEach((_, i) => {
      initialWins[i] = 0;
      initialMatches[i] = 0;
    });
    setTeamWins(initialWins);
    setTeamMatches(initialMatches);
    setSelectedForSwap(null);
    setSwapHistory([]); // Limpa histórico ao sortear novamente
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

      // Guarda o estado atual antes de trocar (para o Undo)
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
    }
  };

  // FUNÇÃO DE DESFAZER A TROCA
  const undoLastSwap = () => {
    if (swapHistory.length === 0) return;
    const previousState = swapHistory[swapHistory.length - 1];
    setGeneratedTeams(previousState);
    setSwapHistory(swapHistory.slice(0, -1));
    setSelectedForSwap(null);
  };

  const finishMatch = async () => {
    const sessionResult = {
      id: Date.now(),
      date: new Date().toLocaleDateString("pt-PT"),
      teams: (generatedTeams || []).map((t, i) => ({
        name: `Equipa ${i + 1}`,
        wins: teamWins[i] || 0,
        matches: teamMatches[i] || 0,
        players: t.map((p) => String(p.name || "")),
      })),
      confirmedIds: confirmedPlayers || [],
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
        }
      ),
    ];
    peladaPlayers.forEach((p) => {
      if (confirmedPlayers.includes(p.id)) {
        let nWins = Number(p.wins || 0),
          sMatches = 0;
        generatedTeams.forEach((team, idx) => {
          if (team.find((tp) => tp.id === p.id)) {
            nWins += Number(teamWins[idx]) || 0;
            sMatches += Number(teamMatches[idx]) || 0;
          }
        });
        let nDebt = Number(p.debt || 0);
        if (p.admStatus !== "adm-isento") {
          if (p.type === "avulso")
            nDebt += Number(currentPelada?.sessionFee || 0);
          else if (p.type === "mensalista" && !p.hasPlayedThisMonth)
            nDebt += Number(currentPelada?.monthlyFee || 0);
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
              matches: (Number(p.matches) || 0) + (sMatches || 1),
              debt: nDebt,
              paid: nDebt === 0,
              hasPlayedThisMonth: true,
            }
          )
        );
      }
    });
    await Promise.all(promises);
    setPresenceConfirmMode(false);
    setActiveTab("historico");
  };

  return (
    <div className="space-y-6">
      {!isMatchActive ? (
        <section className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 text-center mt-4">
          <h2
            className={`text-xl font-black italic uppercase mb-1 ${theme.textMain}`}
          >
            Equipas
          </h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase mb-6 italic">
            {activePlayers.length} atletas selecionados
          </p>

          {/* Caixa de Sorteio Mais Compacta */}
          <div
            className={`p-4 rounded-[1.5rem] flex flex-col md:flex-row items-center justify-center gap-4 mb-6 border shadow-inner ${theme.bgLight} ${theme.borderLight}`}
          >
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-black uppercase mb-1 opacity-50">
                Por Equipa
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    setPlayersPerTeam(Math.max(2, playersPerTeam - 1))
                  }
                  className={`w-8 h-8 rounded-full bg-white font-black shadow-sm ${theme.textSec}`}
                >
                  -
                </button>
                <span className={`text-2xl font-black w-8 ${theme.textMain}`}>
                  {playersPerTeam}
                </span>
                <button
                  onClick={() =>
                    setPlayersPerTeam(Math.min(12, playersPerTeam + 1))
                  }
                  className={`w-8 h-8 rounded-full bg-white font-black shadow-sm ${theme.textSec}`}
                >
                  +
                </button>
              </div>
            </div>
            <button
              onClick={generateTeams}
              className={`text-white px-8 py-3 rounded-xl font-black uppercase italic shadow-xl active:scale-95 transition-all flex items-center gap-2 ${theme.bgMain}`}
            >
              <Shuffle size={18} /> Sortear
            </button>
          </div>

          {generatedTeams.length > 0 && (
            <div className="animate-in fade-in duration-500">
              {/* Barra Superior Compacta com Dica e Botão Desfazer */}
              <div className="flex items-center justify-between mb-4 px-1">
                <p className="text-[9px] font-black text-indigo-500 uppercase flex items-center gap-1.5">
                  <ArrowLeftRight size={12} /> Toca para trocar
                </p>
                {swapHistory.length > 0 && (
                  <button
                    onClick={undoLastSwap}
                    className="text-[9px] font-black text-slate-600 uppercase flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-2 py-1.5 rounded-lg active:scale-95 transition-all shadow-sm"
                  >
                    <RotateCcw size={10} /> Desfazer
                  </button>
                )}
              </div>

              {/* Lista de Equipas Super Compacta */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left mb-6">
                {generatedTeams.map((team, tIdx) => (
                  <div
                    key={tIdx}
                    className={`bg-white border-2 rounded-2xl overflow-hidden shadow-sm ${theme.borderLight}`}
                  >
                    <div
                      className={`p-2 px-3 flex justify-between items-center text-white font-black italic text-[10px] ${theme.bgMain}`}
                    >
                      <span>Equipa {tIdx + 1}</span>
                      <span className="bg-white/20 px-2 py-0.5 rounded-full">
                        Score:{" "}
                        {team.reduce((a, b) => a + Number(b.rating || 0), 0)}
                      </span>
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
                            className={`w-full flex items-center justify-between p-1.5 px-2 rounded-lg transition-all border ${
                              isSel
                                ? "bg-indigo-50 border-indigo-400 scale-[1.02] shadow-sm"
                                : "bg-slate-50/50 border-transparent hover:border-slate-200"
                            }`}
                          >
                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-700 uppercase italic">
                              <div
                                className={`w-1.5 h-1.5 rounded-full ${
                                  p.gender === "F"
                                    ? "bg-pink-400"
                                    : "bg-blue-400"
                                }`}
                              ></div>
                              <span className="truncate">
                                {String(p.name || "")}
                              </span>
                            </div>
                            {p.rating >= 5 && (
                              <Star
                                size={10}
                                className="fill-yellow-400 text-yellow-400 min-w-[10px]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {leftoverPlayers.length > 0 && (
                <div className="bg-slate-50 p-3 rounded-2xl mb-6 border border-slate-100 text-left shadow-inner">
                  <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">
                    A Aguardar ({leftoverPlayers.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {leftoverPlayers.map((p) => (
                      <span
                        key={p.id}
                        className="text-[9px] font-bold px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 shadow-sm uppercase"
                      >
                        {String(p.name || "").split(" ")[0]}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  syncMatchToCloud(
                    teamWins,
                    teamMatches,
                    generatedTeams,
                    leftoverPlayers
                  );
                  setIsMatchActive(true);
                }}
                className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase italic shadow-xl flex items-center justify-center gap-3 text-lg active:scale-95 transition-all"
              >
                <Play size={20} /> Iniciar Pelada
              </button>
            </div>
          )}
        </section>
      ) : (
        <section
          className={`bg-white p-3 md:p-6 rounded-[2rem] shadow-sm border mt-4 text-center ${theme.borderMain}`}
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_red]"></div>
            <span className="text-[9px] font-black uppercase italic text-red-500">
              Gravando ☁️
            </span>
          </div>

          {/* Placar Modo Duplo / Compacto */}
          <div className="grid grid-cols-2 gap-2 mb-6">
            {generatedTeams.map((team, idx) => {
              const wins = Number(teamWins[idx] || 0),
                matches = Number(teamMatches[idx] || 0);
              return (
                <div
                  key={idx}
                  className={`p-2 rounded-2xl border flex flex-col items-center overflow-hidden ${theme.bgLight} ${theme.borderLight}`}
                >
                  <span className="text-[9px] font-black uppercase mb-2 opacity-60 italic">
                    Eq. {idx + 1}
                  </span>

                  <div className="w-full flex flex-col gap-1.5 mb-3">
                    <div className="flex justify-between items-center bg-white p-1.5 rounded-lg shadow-sm border border-slate-100">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">
                        Vit.
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            const nw = {
                              ...teamWins,
                              [idx]: Math.max(0, wins - 1),
                            };
                            setTeamWins(nw);
                            syncMatchToCloud(nw, teamMatches);
                          }}
                          className="w-6 h-6 bg-slate-50 hover:bg-slate-100 rounded-md font-black text-slate-500 active:scale-90 transition-transform"
                        >
                          -
                        </button>
                        <span
                          className={`text-lg font-black italic w-5 text-center leading-none ${theme.textMain}`}
                        >
                          {wins}
                        </span>
                        <button
                          onClick={() => {
                            const nw = { ...teamWins, [idx]: wins + 1 };
                            setTeamWins(nw);
                            syncMatchToCloud(nw, teamMatches);
                          }}
                          className="w-6 h-6 bg-slate-50 hover:bg-slate-100 rounded-md font-black text-slate-500 active:scale-90 transition-transform"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center bg-white p-1.5 rounded-lg shadow-sm border border-slate-100">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">
                        Part.
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            const nm = {
                              ...teamMatches,
                              [idx]: Math.max(0, matches - 1),
                            };
                            setTeamMatches(nm);
                            syncMatchToCloud(teamWins, nm);
                          }}
                          className="w-6 h-6 bg-slate-50 hover:bg-slate-100 rounded-md font-black text-slate-500 active:scale-90 transition-transform"
                        >
                          -
                        </button>
                        <span className="text-lg font-black text-slate-700 italic w-5 text-center leading-none">
                          {matches}
                        </span>
                        <button
                          onClick={() => {
                            const nm = { ...teamMatches, [idx]: matches + 1 };
                            setTeamMatches(nm);
                            syncMatchToCloud(teamWins, nm);
                          }}
                          className="w-6 h-6 bg-slate-50 hover:bg-slate-100 rounded-md font-black text-slate-500 active:scale-90 transition-transform"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="w-full pt-2 border-t border-slate-200/50 flex flex-wrap justify-center gap-0.5">
                    {(team || []).map((p) => (
                      <span
                        key={p.id}
                        className="text-[7px] font-black px-1.5 py-0.5 rounded bg-white border border-slate-100 text-slate-500 uppercase shadow-sm max-w-[50px] truncate"
                      >
                        {String(p.name || "").split(" ")[0]}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {leftoverPlayers.length > 0 && (
            <div className="bg-slate-50 p-2 rounded-xl mb-4 border border-slate-100 shadow-inner text-center">
              <div className="flex flex-wrap justify-center gap-1">
                {leftoverPlayers.map((p) => (
                  <span
                    key={p.id}
                    className="text-[7px] font-black px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-400 uppercase"
                  >
                    {String(p.name || "").split(" ")[0]}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => {
              setConfirmedPlayers(activePlayers.map((p) => p.id));
              setPresenceConfirmMode(true);
            }}
            className="w-full bg-slate-800 text-white py-4 rounded-2xl font-black uppercase italic shadow-xl flex items-center justify-center gap-2 text-sm active:scale-95 transition-all"
          >
            <CheckCircle2 size={18} /> Finalizar Pelada
          </button>
          <button
            onClick={() =>
              showConfirm("Eliminar partida atual?", async () => {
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
                  { ...currentPelada, activeMatch: null }
                );
              })
            }
            className="mt-4 text-[9px] font-black text-slate-400 uppercase italic hover:text-red-500 transition-colors"
          >
            Cancelar Tudo
          </button>
        </section>
      )}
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
    </div>
  );
};

// =========================================================================
// COMPONENTE: FINANCEIRO
// =========================================================================
const FinanceTab = ({ currentPelada, peladaPlayers }) => {
  const { db, appId, showConfirm, theme, showAlert } = useContext(AppContext);
  const [showExpenses, setShowExpenses] = useState(false);
  const [isEditingFees, setIsEditingFees] = useState(false);
  const [newExpense, setNewExpense] = useState({ description: "", value: "" });
  const [paymentModal, setPaymentModal] = useState(null);

  const financialStats = useMemo(() => {
    if (!currentPelada) return { cash: 0, out: 0, pending: 0 };
    const out = (currentPelada.expenses || []).reduce(
      (acc, e) => acc + (Number(e.value) || 0),
      0
    );
    const cash = (Number(currentPelada.currentCash) || 0) - out;
    const pending = peladaPlayers.reduce(
      (acc, p) => acc + (Number(p.debt) || 0),
      0
    );
    return { cash, out, pending };
  }, [peladaPlayers, currentPelada]);

  const updateFees = async (m, s, c) => {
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
    if (paymentModal.mode === "pay") {
      nCash += amt;
      nDebt = Math.max(0, nDebt - amt);
    } else if (paymentModal.mode === "refund") {
      nCash -= amt;
      nDebt += amt;
    } else {
      nDebt = amt;
    }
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
      { ...currentPelada, currentCash: nCash }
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
      { ...pUpd, debt: nDebt, paid: nDebt === 0, hasPlayedThisMonth: true }
    );
    setPaymentModal(null);
  };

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
              onClick={() => setShowExpenses(false)}
              className={`text-xs font-black uppercase transition-all ${
                !showExpenses
                  ? theme.textSec + " border-b-2 " + theme.borderMain
                  : "text-slate-400"
              }`}
            >
              Caixa
            </button>
            <button
              onClick={() => setShowExpenses(true)}
              className={`text-xs font-black uppercase transition-all ${
                showExpenses
                  ? "text-red-600 border-b-2 border-red-600"
                  : "text-slate-400"
              }`}
            >
              Despesas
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
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className="text-[8px] font-black uppercase block mb-1">
                  Mensal
                </label>
                <input
                  type="number"
                  id="efMonthly"
                  className="w-full p-2 rounded-xl bg-white text-sm font-bold shadow-inner outline-none"
                  defaultValue={currentPelada?.monthlyFee}
                />
              </div>
              <div>
                <label className="text-[8px] font-black uppercase block mb-1">
                  Avulso
                </label>
                <input
                  type="number"
                  id="efSession"
                  className="w-full p-2 rounded-xl bg-white text-sm font-bold shadow-inner outline-none"
                  defaultValue={currentPelada?.sessionFee}
                />
              </div>
              <div>
                <label className="text-[8px] font-black uppercase block mb-1">
                  Fundo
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
                    document.getElementById("efMonthly").value,
                    document.getElementById("efSession").value,
                    document.getElementById("efCash").value
                  )
                }
                className={`flex-1 py-3 rounded-xl text-white font-black uppercase text-[10px] shadow-md ${theme.bgSec}`}
              >
                Salvar Valores
              </button>
              <button
                onClick={() =>
                  showConfirm(
                    "Isto limpa o registo mensal dos atletas para novas cobranças. Confirmar?",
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
                      prs.push(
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
                          { ...currentPelada, expenses: [] }
                        )
                      );
                      await Promise.all(prs);
                      setIsEditingFees(false);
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
          {!showExpenses ? (
            peladaPlayers
              .filter((p) => Number(p.debt || 0) > 0 || p.hasPlayedThisMonth)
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
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      setPaymentModal({
                        isOpen: true,
                        player,
                        amount: player.debt || "",
                        mode: "pay",
                      })
                    }
                    className={`px-5 py-2 rounded-2xl text-[10px] font-black ${theme.bgMain} text-white shadow-md active:scale-95 transition-transform`}
                  >
                    GERIR
                  </button>
                </div>
              ))
          ) : (
            <div className="p-6">
              <div className="flex flex-col sm:flex-row gap-2 mb-6">
                <input
                  type="text"
                  placeholder="Descrição do Gasto"
                  className="w-full sm:flex-1 p-3 bg-slate-50 rounded-xl outline-none font-medium border border-transparent focus:border-red-200 transition-all"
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
                    className="flex-1 sm:w-24 p-3 bg-slate-50 rounded-xl outline-none font-black border border-transparent focus:border-red-200 transition-all"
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
                            ...(currentPelada.expenses || []),
                            {
                              id: Date.now(),
                              description: String(newExpense.description),
                              value: Number(newExpense.value),
                            },
                          ],
                        }
                      );
                      setNewExpense({ description: "", value: "" });
                    }}
                    className="bg-red-500 text-white p-3 px-5 rounded-xl shadow-lg active:scale-90 transition-transform"
                  >
                    <Plus />
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {(currentPelada.expenses || []).map((exp) => (
                  <div
                    key={exp.id}
                    className="flex justify-between items-center p-4 bg-white rounded-2xl border border-slate-100 shadow-sm animate-in slide-in-from-right-4 duration-300"
                  >
                    <p className="font-black text-slate-700 italic text-xs uppercase">
                      {String(exp.description || "")}
                    </p>
                    <div className="flex items-center gap-4">
                      <span className="font-black text-red-600 italic">
                        R$ {Number(exp.value || 0).toFixed(2)}
                      </span>
                      <button
                        onClick={() =>
                          showConfirm("Eliminar despesa?", async () => {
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
        </div>
      </section>
      {paymentModal && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl scale-in-center">
            <h2
              className={`text-xl font-black uppercase mb-1 italic ${theme.textMain}`}
            >
              Financeiro
            </h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase mb-6 tracking-widest">
              {String(paymentModal.player?.name || "")}
            </p>
            <div className="flex gap-2 mb-6 p-1 bg-slate-100 rounded-2xl shadow-inner">
              {["pay", "refund", "edit"].map((m) => (
                <button
                  key={m}
                  onClick={() => setPaymentModal({ ...paymentModal, mode: m })}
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
            <input
              type="number"
              className="w-full p-4 rounded-2xl bg-slate-50 mb-6 text-center font-black text-xl outline-none border-2 border-transparent focus:border-indigo-400 transition-all"
              value={paymentModal.amount}
              onChange={(e) =>
                setPaymentModal({ ...paymentModal, amount: e.target.value })
              }
              placeholder="0.00"
            />
            <button
              onClick={handlePayment}
              className={`w-full py-4 rounded-2xl text-white font-black uppercase italic shadow-lg active:scale-95 transition-transform ${theme.bgMain}`}
            >
              Confirmar Operação
            </button>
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
    });
    return Object.values(stats).sort(
      (a, b) =>
        b.wins - a.wins || b.wins / (b.matches || 1) - a.wins / (a.matches || 1)
    );
  }, [currentPelada?.history, rankingFilter, peladaPlayers]);

  if (activeTab === "ranking")
    return (
      <div className="space-y-6 mt-4">
        <section
          className={`p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden ${theme.bgMain}`}
        >
          <Trophy className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 rotate-12" />
          <h2 className="text-2xl font-black italic uppercase tracking-tighter">
            Ranking Global
          </h2>
          <select
            className="mt-6 bg-white/10 text-xs font-black p-3 rounded-xl w-full border border-white/20 outline-none"
            value={rankingFilter}
            onChange={(e) => setRankingFilter(e.target.value)}
          >
            <option value="all" className="text-slate-900">
              Histórico Completo
            </option>
          </select>
        </section>
        <div className="space-y-3 px-2">
          {processedRanking.map((atleta, idx) => (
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
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    {atleta.matches} Partidas
                  </p>
                </div>
              </div>
              <div className="text-right flex flex-col items-end">
                <div className="flex items-center gap-1">
                  <TrendingUp size={14} className="text-emerald-500" />
                  <span className="text-xl font-black text-emerald-600 italic tracking-tighter">
                    {atleta.wins} V
                  </span>
                </div>
                <span
                  className={`text-[9px] font-bold uppercase mt-1 px-2 py-0.5 rounded-md ${theme.bgLight} ${theme.textSec}`}
                >
                  {atleta.matches > 0
                    ? Math.round((atleta.wins / atleta.matches) * 100)
                    : 0}
                  %
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  return (
    <div className="space-y-6 mt-4 animate-in slide-in-from-bottom-4 duration-500">
      <div className="px-4 flex justify-between items-center">
        <h2 className="text-xl font-black italic uppercase tracking-tighter text-slate-800">
          Sessões Passadas
        </h2>
        <History className="text-slate-200" />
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
                  {item.date}
                </span>
              </div>
              <span className="text-[8px] font-black uppercase bg-white/20 px-3 py-1 rounded-full">
                {(item.confirmedIds || []).length} Craques
              </span>
            </div>
            <div className="p-6 flex justify-around bg-slate-50/50">
              {(item.teams || []).map((t, idx) => (
                <div key={idx} className="text-center">
                  <p className="text-[9px] font-black text-slate-400 uppercase mb-1 italic">
                    Equipa {idx + 1}
                  </p>
                  <p
                    className={`text-3xl font-black italic tracking-tighter ${theme.textMain}`}
                  >
                    {t.wins}{" "}
                    <span className="text-sm opacity-50 font-bold">
                      / {t.matches}
                    </span>
                  </p>
                  <span
                    className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase ${
                      t.wins / (t.matches || 1) >= 0.5
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {Math.round((t.wins / (t.matches || 1)) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
};

// =========================================================================
// SCREENS PRINCIPAIS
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
  } = useContext(AppContext);
  const isOwner = currentPelada?.ownerId === user?.uid,
    currentSport = String(currentPelada?.sport || "futebol");
  const copyInvite = () => {
    if (currentPelada?.inviteCode) {
      navigator.clipboard.writeText(currentPelada.inviteCode);
      showAlert("Código Copiado!");
    }
  };
  return (
    <div className="min-h-screen bg-slate-50 pb-28 font-sans">
      <header
        className={`text-white p-6 sticky top-0 z-20 shadow-xl ${theme.bgMain} transition-all duration-500`}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => setView("pelada-list")}
            className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-all"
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
                className="p-1.5 bg-white/10 rounded-lg"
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
        {activeTab === "financeiro" && (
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
      {isSportSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-6">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in duration-200">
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
            <div className="bg-slate-50 p-6 rounded-[2rem] text-center mb-6 border border-slate-100 shadow-inner">
              <p className="text-[10px] font-black uppercase mb-2 text-slate-400 tracking-widest">
                Código de Convite
              </p>
              <div className="bg-white p-4 rounded-xl flex justify-between items-center shadow-sm">
                <span
                  className={`font-black text-2xl tracking-[0.2em] ${theme.textMain}`}
                >
                  {String(currentPelada?.inviteCode || "")}
                </span>
                <button
                  onClick={copyInvite}
                  className={`p-3 rounded-lg transition-colors ${theme.bgLight} ${theme.textSec} hover:bg-slate-100`}
                >
                  <Copy size={18} />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl mb-6 shadow-sm border border-slate-100">
              <span className="text-sm font-bold text-slate-700">
                Visualizar Notas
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
            {isOwner && (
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
                          { ...currentPelada, sport: s }
                        );
                        showAlert(`Modo ${s.toUpperCase()} Ativo!`);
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
            )}
            <button
              onClick={() => setIsSportSettingsOpen(false)}
              className={`w-full py-4 rounded-xl text-white font-black uppercase text-xs shadow-lg active:scale-95 transition-transform ${theme.bgMain}`}
            >
              Fechar Menu
            </button>
            {isOwner && (
              <button
                onClick={() =>
                  showConfirm(
                    "Apagar este grupo permanentemente?",
                    async () => {
                      await deleteDoc(
                        doc(
                          db,
                          "artifacts",
                          appId,
                          "public",
                          "data",
                          "peladas",
                          currentPelada.id.toString()
                        )
                      );
                      peladaPlayers.forEach((p) =>
                        deleteDoc(
                          doc(
                            db,
                            "artifacts",
                            appId,
                            "public",
                            "data",
                            "players",
                            p.id.toString()
                          )
                        )
                      );
                      setView("pelada-list");
                    }
                  )
                }
                className="w-full mt-4 text-[9px] font-black text-red-300 uppercase hover:text-red-500 transition-colors"
              >
                Eliminar Grupo
              </button>
            )}
          </div>
        </div>
      )}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md border border-slate-200 p-2 flex justify-around items-center shadow-2xl z-[20] rounded-full w-[94%] max-w-md border-t-4 border-t-white">
        {[
          { id: "jogadores", icon: Users },
          { id: "times", icon: Shuffle },
          { id: "financeiro", icon: DollarSign },
          { id: "ranking", icon: Trophy },
          { id: "historico", icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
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
              <Icon size={22} />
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
    [isNewPeladaModalOpen, setIsNewPeladaModalOpen] = useState(false),
    [newPeladaData, setNewPeladaData] = useState({
      name: "",
      monthlyFee: "50",
      sessionFee: "20",
      currentCash: "0",
      sport: "futebol",
    });

  const peladas = useMemo(
      () => allPeladas.filter((p) => (p.members || []).includes(user?.uid)),
      [allPeladas, user]
    ),
    currentPelada = peladas.find((p) => p.id === selectedPeladaId),
    peladaPlayers = useMemo(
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
      (s) => setAllPeladas(s.docs.map((d) => d.data()))
    );
    const ply = onSnapshot(
      collection(db, "artifacts", appId, "public", "data", "players"),
      (s) => setPlayers(s.docs.map((d) => d.data()))
    );
    return () => {
      pld();
      ply();
    };
  }, [user, appId, db]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      try {
        await createUserWithEmailAndPassword(auth, email, password);
      } catch {
        setAuthError("Dados inválidos. Verifique e tente de novo.");
      }
    }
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
          <h1 className="text-2xl font-black uppercase italic mb-8 tracking-tighter text-slate-800">
            Pelada Manager
          </h1>
          {authError && (
            <p className="text-red-500 text-xs font-bold mb-4 bg-red-50 p-2 rounded-lg">
              {authError}
            </p>
          )}
          <form onSubmit={handleAuth} className="space-y-4">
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
              placeholder="Password"
            />
            <button className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase italic shadow-xl active:scale-95 transition-all">
              Entrar / Criar Conta
            </button>
          </form>
          <button
            onClick={() => {
              if (!email)
                return setAuthError("Digita o e-mail acima primeiro.");
              sendPasswordResetEmail(auth, email);
              setAlertModal({
                isOpen: true,
                message: "Link de recuperação enviado!",
              });
            }}
            className="mt-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-colors"
          >
            Esqueci-me da senha
          </button>
        </div>
      </div>
    );

  return (
    <AppContext.Provider
      value={{
        user,
        db,
        appId,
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
      {isNewPeladaModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/80 p-6 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
            <h2 className="font-black italic uppercase mb-6 text-slate-800">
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
                        ? theme.bgSec + " text-white shadow-md"
                        : "text-slate-400"
                    }`}
                  >
                    {s === "futebol" ? "⚽ Fut" : "🏐 Vôlei"}
                  </button>
                ))}
              </div>
              <button
                onClick={async () => {
                  if (!newPeladaData.name) return;
                  const nP = {
                    id: Date.now(),
                    ...newPeladaData,
                    ownerId: user.uid,
                    members: [user.uid],
                    inviteCode: Math.random()
                      .toString(36)
                      .substring(2, 8)
                      .toUpperCase(),
                    history: [],
                    expenses: [],
                    currentCash: 0,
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
                }}
                className={`w-full py-4 text-white rounded-2xl font-black uppercase italic shadow-lg mt-4 ${theme.bgMain}`}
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
            className={`p-6 text-white shadow-xl flex justify-between items-center sticky top-0 z-10 ${theme.bgMain}`}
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
              className={`p-6 rounded-[2rem] border-2 border-dashed mt-6 mb-8 text-center flex flex-col items-center ${theme.bgLight} ${theme.borderLight}`}
            >
              <Share2 className={`mb-2 ${theme.textLight}`} size={32} />
              <h3
                className={`font-black uppercase italic mb-4 ${theme.textMain}`}
              >
                Código de Convite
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
                  onClick={async () => {
                    const t = allPeladas.find(
                      (p) => String(p.inviteCode) === inviteCodeInput.trim()
                    );
                    if (t) {
                      if (!(t.members || []).includes(user.uid))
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
                          { ...t, members: [...(t.members || []), user.uid] }
                        );
                      setSelectedPeladaId(t.id);
                      setView("manage");
                    } else {
                      setAlertModal({
                        isOpen: true,
                        message: "Código não encontrado!",
                      });
                    }
                  }}
                  className={`text-white px-8 rounded-2xl font-black uppercase shadow-lg ${theme.bgSec}`}
                >
                  Entrar
                </button>
              </div>
            </div>
            <div className="flex justify-between items-center mb-6 px-2">
              <h2 className="font-black italic uppercase text-slate-800">
                Grupos Guardados
              </h2>
              <button
                onClick={() => setIsNewPeladaModalOpen(true)}
                className={`text-white p-4 rounded-3xl shadow-xl hover:scale-105 active:scale-95 transition-all ${theme.bgMain}`}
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
                  className={`bg-white p-6 rounded-[2.5rem] shadow-sm border flex items-center justify-between cursor-pointer hover:border-slate-300 transition-colors ${theme.borderLight}`}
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
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mt-1">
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
,
     
       
       
 

   
   
   
   
   
   
   
   
   
  
    
     
     
     
   
    
    
    
    
    
   
   
   
   
   
   
   ,
 
    
   
  
   
     
        
          
         
         
         
         
         
         
        
       
      
    
      
     
    
     
     
         
         
         
         
         
         
         
         
         ,
       
      
        
       
       
       
       
       
       
      
     
    
     
     
     
     
     
     ,
   
          
            
          
          
            
          
        
           
           
          
            
          
           
             
             
           
           
          
            
           (
           
              
              
            
          )
            
             
               
               
               
               
            
              
               
               
                  
                
                  
                    (
                      
                   ) (
                      
                    )
                    
                   
                      
                    
                  
                      (
                      
                       
                      
                        
                      
                    )   (
                     
                        
                      
                    )      
                     
                        
                         
                         
                      
                    
                      
                        
                       
                          
                           
                           
                        
                      
                        
                        (
                        
                          
                           ,
                         (
                            
                             
                             
                            
                          )
                        
                      )          
                   
                     
                     
                     
                   
                   
                  
                    
                    
                   
                     
                       
                          
                            
                           
                           
                           
                           
                           
                           
                          
                        
                     
                    
                   
                  
                    
                        
              
               
              
                
              
              
               
               
              
                
              
            
               
               
               
               
               
                 
                
             
                 
                 
                    
                     
                     
                  
                
                  
                
                 
                 
                    
                     
                     
                  
                
                  
                () (
                 
                   
                   
                   
                      
                       
                       
                    
                  
                    
                  
                )
                 
                   
                  
                 
                    
                     
                     
                  
                
                  
                
                 
                 
                    
                     
                     
                  
                
                  
                
                
                  
                
                
                 
                   
                     
                     ,
                   
                  
                 
                    
                  
                
                  
                   
                      
                    
                  
                
              
                
                  
                
                   (
                   
                     
                     
                     
                        
                         
                         
                      
                     
                       
                      
                   
                  )
                
             
             
            
              
            
   
         ""
           
           
         ""
           
           
       
       
     
     
     
     
     
   
        
          
         
         
         
         
         
         
        
           
           
           
           
           
           ,
         ,  
      
     
   
     
     }

     
       
       
       
         
         
         
       
       
       
       
     
     
     
   
   
     
   
       
       }

        
       ,
      
     
       
       
       
       ,
     
      
        
          
         
         
         
         
         
         
        
       
         
         
         ,
       
      ,
    
         
         
           
           
         
       
           
           
          
            
              
             
             
             
             
             
             
            
           
             
             
             
             
             
             ,
           
          
        
   
           
          
            
          
            </p>

           
          
                
              
                 
                   
                  
                 
                
                  
                
                  
                
                 
                   
                  
                 
                
                  
                
             
             
            
              
            
                   
                
                   
                   
                  
                   
                   
                  
                     
                    
                        {" "}
                       
                      
                         
                         
                           
                           
                           
                              
                               ""
                               ""
                            
                          
                               
                                  
                                   
                                   
                                
                              
                                
                              (
                              
                               
                               
                             
                            )
                    
                  ()
                       
                       
                      
                        ""
                      
               
                 
                    
                   
                   
                   
                  
                 
               
               
              
                
              
         
        
            
            
              
            </div>

               
                 
                 
                
                    </span>flex justiyarunditemscenterlexcolod mb-1ili
                        órias
                      
                         
                           
                              
                                ,
                            
                           
                           
                         
                         77wid-lg shaows
                        
                          
                        
                         2x8
                        
                          
                        
                         
                                
                           
                           
                         
                         77wilg shaow-sm
                        
                          
                        lx-colodmb1 alic
                        idas
                      
                         
                           
                              
                                ,
                            
                           
                           
                         
                         77wilg shaow-sm
                        
                          
                        2x8
                          
                        
                         
                                
                           
                           
                         
                         77wid-lg shaows
                        
                          
                         (
                     
                       
                       
                      
                        ""
                      
                    )()
                   
                   
                  
                    ""
                  
           
             ()
             
           
           
          
             
          
           
             
               
                  
                    
                    
                    
                    
                    
                    
                    
                  
                    
                
             
            
           
          
            
          
             
            
              
            
                  (
                  
                   
                   
                     
                        
                         ()
                         
                      
                    
                   
                      
                       
                       
                    
                  
                    
                    (
                      
                   ) (
                      
                    )
                  
                )  
            
             
             
            
              
            
             
             
            
              
            
      
     
    
      
     
    
      
        
       
       
       
       
       
       
      
     
 
         
         
         ,
     }()
     
     
     
}
     
     
}
     
   
      
        
       
       
       
       
       
       
      
     
    
      
        
       
       
       
       
       
       
      
     
    
         
        
          
            
          
          
            
          
        
          
            
          
          
            
          
        
          
            
          
          
            
          
        
             
             
                
                 
                 
              
            
              
            
             
             
                
                 
                 
              
            
              
            
           
           
              
               ""
               ""
            
          
             
          
           
          
                
                  
                
                
                 
                 
                 
                 
               
              
                
                  
                
                
                 
                 
                 
                 
               
              
                
                  
                
                
                 
                 
                 
                 
               
              
               
                 
                    
                   
                   
                  
                
               
              
                
              
               
                 
                    
                         ()
                       
                          
                            
                            
                            
                            
                           
                           
                           
                          
                         
                        
                            
                        
                          
                            
                            
                            
                            
                           
                           
                           
                          
                         
                        
                            
                           
                  
                
               
              
                 
               (
           
              ()  
              ()    
                 
                 
                        
                     
                          
                         
                         
                      
                    
                        (
                         
                     ) (
                         
                      )
                        
                      
                        
                      
                      
                        {""}
                          
                      
                            
                   
                     
                       
                       
                         
                       ,
                     
                    
                   
                  
                    
                          
         ) 
                 
                 
                 
                 
                 ()
                   
                      
                     ,
                    
                  
                
                   
                   
                   
                   
                   ()
                       
                    
                  
                   
                      
                     
                        
                          
                          
                          
                          
                          
                          
                          
                        
                       
                         
                         
                              
                           
                              
                             
                             ,
                            ,
                          ,
                       
                      
                         
                   
                   
                  
                     
                  ()
                   
                   
                  
                      
                    
                      
                        
                      
                      
                       
                         
                           
                              ()
                            
                           
                              
                                
                                
                                
                                
                                
                                
                                
                              
                               
                            
                         
                        
                       
                      
                         
                      
                     (
       
              
             
            
              
                
              
                
              () (
               
                 
                   
                 
                      
                         ""
                       ""
                  
                
                  
                   
                   
                   
                   
                
              )
                
             
             
             
             ()
                 
              
             
               
             
             
            
              
                
             
             
            
              
                
        
      )
   (
      )
       (
         
         
         
         
         ,
       )
    ()
     
        
       
      
       ()()
         
            ()
          
         
           
           
             
         
       
      
               
    
     
        
         
        
          
          
            
          
          
           
           
           ()
          
            
              
            
          
          
              
             
             
                
              
            
              
                
                 
                    
                     
                     
                  
                
                  
                
                
                  
                    
                  
                  
                    
                  
                
              
              
                
                  
                  
                    
                  
                
                
                 
                
                  
                       
                   
                  
                
              
                
            
        
          
        
        
       (
       
          
        
      )(()
           
           
          
             
            
              
                
                
                  
                
              
              
                
              
            
                  
                    
                    
                   
                  
                    }{" "
                   
                      
                    
                    
                   
                          
                       ""
                       ""
                    
                  
                          
                      
            )
   
   
   
   
   
   
   
   ,
 
   
   
     
     
   
 
       
      
          
           
           
          
             
          
            
              
                
              
              
               
               
              
                 
              
            
            
             
            
              
            
          
          
        (
          
           
           
         
        )(
          
           
           
           
         
        )(
          
           
           
         
        )(
          
           
           
           
         
        )
            
              
                
              
              
               
               
              
                 
              
              
              
                
              
              
                
                 
                
                  
                
                
                 
                 
                
                   
                
              
              
              
                
              
              
               
               
                  
                
              
                
                 
                    
                  
                
              
                
                
                  
                    "" ""() (
                   
                     
                     
                       
                          
                            
                            
                            
                            
                            
                            
                            
                          
                           
                        
                       
                     
                     
                          
                           ""
                           ""
                      
                    
                      """"""
                    
                  )        
             
             
            
              
              (
              
               
                 
                    
                             
                        
                          
                          
                          
                          
                          
                          
                          
                        
                                ()
                       
                          
                            
                            
                            
                            
                            
                            
                            
                          
                        
                                          
                  
                
               
              
                
              
            )  
        
         
         
         ,
             
             
             
                
                 
                 
              
            
   
   
   
   
   
   
   
   
   
   
     
     
     ,
   
   
   
     
     
     
     
     ,
   
      ()
     
    
   ()
   
      ()
     
    
     
     
     
     
     
     
     
     
     
     
       
       ,
   ()
     
     
   
     
      
     ()()
    
      
     ()()
    
     
     
   
   
     
}
     
       
     
       
     
   
    (
     
         
        
          
        
      
    )
   (
      
        
          
           
           
         
          
            
          
          (
            
              
            
          )
          
            
             
             
             
             
             ()
             
           
            
             
             
             
             
             ()
             
           
            
              
            
          
          
           
              
               
             
             
                 
                ,
              
           
           
          
            
          
        
      
    )
     
       
       
       
       ()    
       
              
       
       
       
       ,
     
    (
        
          
            
             
            
              
            
            
              
            
            
                 
             
            
              
            
          
        
      ) (
       
          
            
             
             
            
            
              
            
            
              
            
            
              
               
                 
                     
                    
                    ,
                  
                
               
              
                
              
              
               
                 
                 
                     
                    
                    ,
                  
               
               
              
                
              
            
          
        
      ) (
       
          
            
              
            
            
              
               
               
               
               
               ()
                   
                
              
              
                "" ""()(
                  
                   
                   
                       
                    
                   
                        
                          " "
                         ""
                    
                  
                    """"""
                  
                )
              
              
               
                  
                 
                   
                   
                   
                   
                   
                      
                      
                      
                   
                   
                   ,
                 
                 
                    
                      
                      
                      
                      
                      
                      
                      
                    
                   
                  
                 
               
               
              
                
              
              
               
               
              
                
              
            
          
        
      ) (
       
          
           
          
            
            
              
            
            
             
             
            
               
            
          
          
            
             
            
               
              
               
              
                
              
              
                
                 
                 
                 
                 
                 
                 ()
                   
                  
                
                
                 
                   
                      ()
                    
                    
                        
                       
                          
                            
                            
                            
                            
                            
                            
                            
                          
                              
                        
                     
                     
                   
                     
                         
                        ,
                      
                   
                 
                 
                
                  
                
              
            
            
              
                
              
              
               
               
              
                 
              
            
            
              () (
               
                 
                 
                   
                   
                 
                 
                
                  
                    
                     
                            
                           
                           
                      
                    
                            (
                         
                      )  (
                         
                      )
                    
                    
                      
                        
                      
                      
                          
                      
                    
                  
                   
                
              )
            
          
        
      ) (
       
         
         
         
       
      )
