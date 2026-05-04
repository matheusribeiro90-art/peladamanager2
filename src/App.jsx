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
  Wallet,
  Receipt,
  MinusCircle,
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
  console.warn("Aviso: A utilizar chaves manuais do código.");
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== "undefined" ? __app_id : "meu-pelada-manager";

// =========================================================================
// COMPONENTES REUTILIZÁVEIS E CONTEXTO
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

const AppContext = createContext({});

// =========================================================================
// SEPARADOR: JOGADORES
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

  const removePlayer = async (id) => {
    showConfirm("Tens a certeza que desejas remover este atleta?", async () => {
      await deleteDoc(
        doc(db, "artifacts", appId, "public", "data", "players", id.toString())
      );
    });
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

  const startEditing = (player) => {
    setEditingPlayerId(player.id);
    setNewPlayer({ ...player });
    setIsPlayerFormOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end px-4 pt-4 mb-2">
        <div>
          <h2 className="text-xl font-black italic uppercase tracking-tighter text-slate-800">
            Inscritos
          </h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
            {activePlayers.length} vão jogar hoje (de {peladaPlayers.length})
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleAllPlayers}
            className={`text-[10px] font-black uppercase px-3 py-2 rounded-xl transition-colors ${theme.textSec} ${theme.bgLight} hover:brightness-95`}
          >
            {isAllSelected ? "Limpar" : "Todos"}
          </button>
          <button
            onClick={() => {
              setEditingPlayerId(null);
              setIsPlayerFormOpen(true);
            }}
            className={`text-white p-3 rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all ${theme.bgMain}`}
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
              <p className="font-bold italic uppercase tracking-widest">
                Sem atletas registados
              </p>
            </div>
          )}
          {[...peladaPlayers]
            .sort((a, b) => {
              if (a.isPlayingToday !== b.isPlayingToday)
                return a.isPlayingToday ? -1 : 1;
              if (a.type !== b.type) return a.type === "mensalista" ? -1 : 1;
              return (a.name || "").localeCompare(b.name || "");
            })
            .map((player) => (
              <div
                key={player.id}
                className={`p-4 px-5 flex items-center justify-between hover:bg-slate-50 transition-all ${
                  player.isPlayingToday === false
                    ? "opacity-50 grayscale-[0.5]"
                    : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => togglePlayingToday(player)}
                    className="transition-transform active:scale-90"
                  >
                    {player.isPlayingToday !== false ? (
                      <CheckCircle2 className={`text-emerald-500`} size={26} />
                    ) : (
                      <Circle className="text-slate-300" size={26} />
                    )}
                  </button>
                  <div
                    className={`relative w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg ${
                      player.gender === "M" ? "bg-blue-500" : "bg-pink-500"
                    } shadow-md`}
                  >
                    {player.name[0]}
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
                    <div className="flex items-center gap-2">
                      <h3
                        className={`font-black text-slate-800 leading-none uppercase italic text-sm ${
                          player.isPlayingToday === false
                            ? "line-through decoration-slate-300"
                            : ""
                        }`}
                      >
                        {player.name}
                      </h3>
                      {player.admStatus !== "comum" && (
                        <span
                          className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${theme.bgLight} ${theme.textSec}`}
                        >
                          ADM
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-[8px] uppercase px-1.5 py-0.5 rounded font-black ${
                          player.type === "mensalista"
                            ? `${theme.bgLight} ${theme.textSec}`
                            : "bg-orange-100 text-orange-600"
                        }`}
                      >
                        {player.type}
                      </span>
                      {showRatings && (
                        <div className="flex gap-1">
                          {Array.from({ length: player.rating || 1 }).map(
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
                <div className="flex gap-1 text-slate-300">
                  <button
                    onClick={() => startEditing(player)}
                    className={`p-2.5 bg-slate-50 text-slate-400 rounded-xl transition-all ${theme.textLightHover} hover:brightness-95`}
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => removePlayer(player.id)}
                    className={`p-2.5 bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* MODAL: Formulário de Jogador */}
      {isPlayerFormOpen && (
        <div className="fixed inset-0 z-[110] flex items-end md:items-center justify-center p-0 md:p-6 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-xl md:rounded-[2.5rem] rounded-t-[2.5rem] shadow-2xl p-8 animate-in slide-in-from-bottom-10 duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2
                className={`text-xl font-black italic uppercase ${theme.textMain}`}
              >
                {editingPlayerId ? "Editar Craque" : "Nova Inscrição"}
              </h2>
              <button
                onClick={() => setIsPlayerFormOpen(false)}
                className="p-2 bg-slate-100 text-slate-400 rounded-full hover:bg-slate-200 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Nome Completo"
                className={`w-full px-5 py-3 rounded-2xl bg-slate-50 border-none outline-none font-medium text-slate-700 ${theme.ring} border-2 border-transparent transition-all`}
                value={newPlayer.name}
                onChange={(e) =>
                  setNewPlayer({ ...newPlayer, name: e.target.value })
                }
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setNewPlayer({ ...newPlayer, gender: "M" })}
                  className={`flex-1 py-3 rounded-2xl font-black uppercase text-xs transition-all ${
                    newPlayer.gender === "M"
                      ? "bg-blue-500 text-white shadow-md"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  Homem
                </button>
                <button
                  onClick={() => setNewPlayer({ ...newPlayer, gender: "F" })}
                  className={`flex-1 py-3 rounded-2xl font-black uppercase text-xs transition-all ${
                    newPlayer.gender === "F"
                      ? "bg-pink-500 text-white shadow-md"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  Mulher
                </button>
              </div>
              <div className="md:col-span-2 flex gap-2 p-1 bg-slate-50 rounded-2xl">
                {["comum", "adm-pagante", "adm-isento"].map((status) => (
                  <button
                    key={status}
                    onClick={() =>
                      setNewPlayer({ ...newPlayer, admStatus: status })
                    }
                    className={`flex-1 py-2.5 rounded-xl font-black uppercase text-[9px] transition-all ${
                      newPlayer.admStatus === status
                        ? `bg-white shadow-sm ${theme.textSec}`
                        : "text-slate-400"
                    }`}
                  >
                    {status === "comum"
                      ? "Comum"
                      : status === "adm-pagante"
                      ? "ADM (Paga)"
                      : "ADM (Isento)"}
                  </button>
                ))}
              </div>
              <div className="md:col-span-2 flex gap-2 p-1 bg-slate-50 rounded-2xl">
                <button
                  onClick={() =>
                    setNewPlayer({ ...newPlayer, type: "mensalista" })
                  }
                  className={`flex-1 py-2.5 rounded-xl font-black uppercase text-[10px] transition-all ${
                    newPlayer.type === "mensalista"
                      ? `bg-white shadow-sm ${theme.textSec}`
                      : "text-slate-400"
                  }`}
                >
                  Mensalista
                </button>
                <button
                  onClick={() => setNewPlayer({ ...newPlayer, type: "avulso" })}
                  className={`flex-1 py-2.5 rounded-xl font-black uppercase text-[10px] transition-all ${
                    newPlayer.type === "avulso"
                      ? "bg-white text-orange-600 shadow-sm"
                      : "text-slate-400"
                  }`}
                >
                  Avulso
                </button>
              </div>
              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl md:col-span-2">
                <span className="text-[10px] font-black text-slate-500 uppercase">
                  {isVolley ? "Líbero" : "Goleiro"}?
                </span>
                <button
                  onClick={() =>
                    setNewPlayer({
                      ...newPlayer,
                      isSpecial: !newPlayer.isSpecial,
                    })
                  }
                  className={`w-12 h-6 rounded-full relative transition-colors ${
                    newPlayer.isSpecial ? theme.bgSec : "bg-slate-300"
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                      newPlayer.isSpecial ? "left-7" : "left-1"
                    }`}
                  ></div>
                </button>
              </div>
              <div className="md:col-span-2 text-center py-2">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">
                  Avaliação Técnica
                </p>
                <div className="flex justify-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={24}
                      className={`cursor-pointer ${
                        star <= newPlayer.rating
                          ? "fill-yellow-400 text-yellow-400"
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
              className={`w-full mt-6 text-white py-4 rounded-2xl font-black uppercase italic shadow-lg transition-colors ${theme.bgMain} ${theme.bgMainHover}`}
            >
              Confirmar Registo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// SEPARADOR: EQUIPAS E SORTEIO
// =========================================================================
const TeamsTab = ({ currentPelada, peladaPlayers, setActiveTab }) => {
  const { db, appId, showAlert, showRatings, theme } = useContext(AppContext);
  const [playersPerTeam, setPlayersPerTeam] = useState(6);
  const [generatedTeams, setGeneratedTeams] = useState([]);
  const [leftoverPlayers, setLeftoverPlayers] = useState([]);
  const [isMatchActive, setIsMatchActive] = useState(false);

  const [teamWins, setTeamWins] = useState({});
  const [teamMatches, setTeamMatches] = useState({});

  const [presenceConfirmMode, setPresenceConfirmMode] = useState(false);
  const [confirmedPlayers, setConfirmedPlayers] = useState([]);

  const activePlayers = peladaPlayers.filter((p) => p.isPlayingToday !== false);

  const generateTeams = () => {
    if (activePlayers.length < playersPerTeam) {
      showAlert(
        `Precisas de pelo menos ${playersPerTeam} jogadores selecionados.`
      );
      return;
    }
    const numTeams = Math.floor(activePlayers.length / playersPerTeam);
    let bestTeams = [],
      bestLeftovers = [],
      minPenalty = Infinity;

    for (let i = 0; i < 2000; i++) {
      let pool = [...activePlayers].sort(() => Math.random() - 0.5);
      let currentTeams = Array.from({ length: numTeams }, () => []);

      for (let t = 0; t < numTeams; t++) {
        currentTeams[t] = pool.splice(0, playersPerTeam);
      }
      let leftovers = pool;

      let maxSkill = -Infinity,
        minSkill = Infinity;
      let maxWomen = -Infinity,
        minWomen = Infinity;
      let maxSpec = -Infinity,
        minSpec = Infinity;

      currentTeams.forEach((team) => {
        let skill = 0,
          women = 0,
          specs = 0;
        team.forEach((p) => {
          skill += p.rating || 3;
          if (p.gender === "F") women++;
          if (p.isSpecial) specs++;
        });

        if (skill > maxSkill) maxSkill = skill;
        if (skill < minSkill) minSkill = skill;
        if (women > maxWomen) maxWomen = women;
        if (women < minWomen) minWomen = women;
        if (specs > maxSpec) maxSpec = specs;
        if (specs < minSpec) minSpec = specs;
      });

      const skillDiff = maxSkill - minSkill;
      const genderDiff = maxWomen - minWomen;
      const specDiff = maxSpec - minSpec;

      const penalty = skillDiff + genderDiff * 20 + specDiff * 50;

      if (penalty < minPenalty) {
        minPenalty = penalty;
        bestTeams = currentTeams;
        bestLeftovers = leftovers;
      }
    }

    setGeneratedTeams(bestTeams || []);
    setLeftoverPlayers(bestLeftovers || []);

    const initialWins = {};
    const initialMatches = {};
    (bestTeams || []).forEach((_, i) => {
      initialWins[i] = 0;
      initialMatches[i] = 0;
    });
    setTeamWins(initialWins);
    setTeamMatches(initialMatches);
  };

  const finishMatch = async () => {
    const sessionResult = {
      id: Date.now(),
      date: new Date().toLocaleDateString("pt-PT"),
      teams: (generatedTeams || []).map((t, i) => ({
        name: `Equipa ${i + 1}`,
        wins: teamWins[i] || 0,
        matches: teamMatches[i] || 0,
        players: t.map((p) => p.name),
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
        }
      ),
    ];

    peladaPlayers.forEach((p) => {
      if ((confirmedPlayers || []).includes(p.id)) {
        let newWins = p.wins || 0;
        let sessionMatchesPlayed = 0;

        (generatedTeams || []).forEach((team, idx) => {
          if (team.find((tp) => tp.id === p.id)) {
            newWins += teamWins[idx] || 0;
            sessionMatchesPlayed += teamMatches[idx] || 0;
          }
        });

        const matchesToAdd =
          sessionMatchesPlayed > 0 ? sessionMatchesPlayed : 1;
        const isAvulso = p.type === "avulso";
        const isMensalista = p.type === "mensalista";
        const isAdmIsento = p.admStatus === "adm-isento";
        let novaDivida = p.debt || 0;

        if (!isAdmIsento) {
          if (isAvulso) novaDivida += currentPelada?.sessionFee || 0;
          else if (isMensalista && !p.hasPlayedThisMonth)
            novaDivida += currentPelada?.monthlyFee || 0;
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
              wins: newWins,
              matches: (p.matches || 0) + matchesToAdd,
              debt: novaDivida,
              paid: novaDivida === 0,
              hasPlayedThisMonth: true,
            }
          )
        );
      }
    });

    await Promise.all(promises);
    setIsMatchActive(false);
    setGeneratedTeams([]);
    setPresenceConfirmMode(false);
    setActiveTab("historico");
  };

  return (
    <div className="space-y-6">
      {!isMatchActive ? (
        <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 text-center mt-4">
          <h2
            className={`text-xl font-black italic uppercase mb-2 tracking-tight ${theme.textMain}`}
          >
            Equilibrar Equipas
          </h2>
          <p className="text-xs text-slate-400 font-bold uppercase mb-8 tracking-widest italic">
            {activePlayers.length} atletas selecionados
          </p>

          <div
            className={`p-6 rounded-[2rem] flex flex-col md:flex-row items-center justify-center gap-8 mb-10 border shadow-inner ${theme.bgLight} ${theme.borderLight}`}
          >
            <div className="flex flex-col items-center">
              <span
                className={`text-[10px] font-black uppercase tracking-widest mb-2 ${theme.textLight}`}
              >
                Jogadores por Equipa
              </span>
              <div className="flex items-center gap-4">
                <button
                  onClick={() =>
                    setPlayersPerTeam(Math.max(2, playersPerTeam - 1))
                  }
                  className={`w-10 h-10 rounded-full bg-white font-black shadow-sm hover:bg-slate-50 ${theme.textSec}`}
                >
                  -
                </button>
                <span className={`text-3xl font-black w-10 ${theme.textMain}`}>
                  {playersPerTeam}
                </span>
                <button
                  onClick={() =>
                    setPlayersPerTeam(Math.min(12, playersPerTeam + 1))
                  }
                  className={`w-10 h-10 rounded-full bg-white font-black shadow-sm hover:bg-slate-50 ${theme.textSec}`}
                >
                  +
                </button>
              </div>
            </div>
            <button
              onClick={generateTeams}
              className={`text-white px-10 py-5 rounded-2xl font-black uppercase italic flex items-center gap-3 shadow-xl active:scale-95 transition-all ${theme.bgMain}`}
            >
              <Shuffle size={24} /> Sortear
            </button>
          </div>

          {generatedTeams.length > 0 && (
            <div className="animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left mb-8">
                {generatedTeams.map((team, idx) => (
                  <div
                    key={idx}
                    className={`bg-white border-2 rounded-[2rem] overflow-hidden shadow-sm ${theme.borderLight}`}
                  >
                    <div
                      className={`p-4 flex justify-between items-center text-white font-black italic text-xs ${theme.bgMain}`}
                    >
                      <span>Equipa {idx + 1}</span>
                      {showRatings && (
                        <span
                          className={`bg-white px-2 py-0.5 rounded-full ${theme.textMain}`}
                        >
                          Score: {team.reduce((a, b) => a + (b.rating || 0), 0)}
                        </span>
                      )}
                    </div>
                    <div className="p-4 space-y-2">
                      {team.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/50"
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                p.gender === "F" ? "bg-pink-400" : "bg-blue-400"
                              }`}
                            ></div>
                            <span className="font-bold text-slate-700 text-sm italic">
                              {p.name}
                            </span>
                          </div>
                          {p.isSpecial && (
                            <span className="bg-yellow-100 text-yellow-700 text-[7px] font-black px-1 py-0.5 rounded uppercase">
                              Especial
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {leftoverPlayers.length > 0 && (
                <div className="bg-slate-50 p-6 rounded-3xl mb-8 border-2 border-dashed border-slate-200 text-left">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-tighter">
                    De Fora / Próximos ({leftoverPlayers.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[...leftoverPlayers]
                      .sort((a, b) =>
                        (a.name || "").localeCompare(b.name || "")
                      )
                      .map((p) => (
                        <span
                          key={p.id}
                          className="bg-white border border-slate-200 px-3 py-1 rounded-full text-xs font-bold text-slate-500 italic shadow-sm"
                        >
                          {p.name}
                        </span>
                      ))}
                  </div>
                </div>
              )}

              <button
                onClick={() => setIsMatchActive(true)}
                className="w-full bg-emerald-600 text-white py-5 rounded-3xl font-black uppercase italic shadow-xl flex items-center justify-center gap-3 text-xl hover:scale-105 active:scale-95 transition-all"
              >
                <Play size={24} /> Iniciar Pelada
              </button>
            </div>
          )}
        </section>
      ) : (
        <section
          className={`bg-white p-8 rounded-[2.5rem] shadow-sm border mt-4 text-center ${theme.borderMain}`}
        >
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div>
            <span className="text-xs font-black uppercase italic text-red-500 tracking-widest">
              Partida a decorrer...
            </span>
          </div>
          <h2
            className={`text-xl font-black italic uppercase mb-8 ${theme.textMain}`}
          >
            Placar da Pelada
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
            {generatedTeams.map((_, idx) => {
              const wins = teamWins[idx] || 0;
              const matches = teamMatches[idx] || 0;
              const aproveitamento =
                matches > 0 ? Math.round((wins / matches) * 100) : 0;

              return (
                <div
                  key={idx}
                  className={`p-6 rounded-[2rem] border-2 flex flex-col items-center ${theme.bgLight} ${theme.borderLight}`}
                >
                  <span
                    className={`text-[10px] font-black uppercase mb-4 ${theme.textLight}`}
                  >
                    Equipa {idx + 1}
                  </span>

                  <div className="flex w-full justify-around items-center mb-4">
                    <div className="flex flex-col items-center">
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">
                        Vitórias
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setTeamWins((p) => ({
                              ...p,
                              [idx]: Math.max(0, (p[idx] || 0) - 1),
                            }))
                          }
                          className={`w-10 h-10 bg-white rounded-xl shadow-sm font-black hover:bg-slate-50 transition-colors ${theme.textSec}`}
                        >
                          -
                        </button>
                        <span
                          className={`text-4xl font-black tracking-tighter italic w-12 text-center ${theme.textMain}`}
                        >
                          {wins}
                        </span>
                        <button
                          onClick={() =>
                            setTeamWins((p) => ({
                              ...p,
                              [idx]: (p[idx] || 0) + 1,
                            }))
                          }
                          className={`w-10 h-10 bg-white rounded-xl shadow-sm font-black hover:bg-slate-50 transition-colors ${theme.textSec}`}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col items-center">
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">
                        Partidas
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setTeamMatches((p) => ({
                              ...p,
                              [idx]: Math.max(0, (p[idx] || 0) - 1),
                            }))
                          }
                          className={`w-10 h-10 bg-white rounded-xl shadow-sm text-slate-600 font-black hover:bg-slate-50 transition-colors`}
                        >
                          -
                        </button>
                        <span
                          className={`text-4xl font-black text-slate-700 tracking-tighter italic w-12 text-center`}
                        >
                          {matches}
                        </span>
                        <button
                          onClick={() =>
                            setTeamMatches((p) => ({
                              ...p,
                              [idx]: (p[idx] || 0) + 1,
                            }))
                          }
                          className={`w-10 h-10 bg-white rounded-xl shadow-sm text-slate-600 font-black hover:bg-slate-50 transition-colors`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 flex items-center gap-2 mt-2">
                    <TrendingUp
                      size={14}
                      className={
                        aproveitamento >= 50
                          ? "text-emerald-500"
                          : "text-orange-500"
                      }
                    />
                    <span className="text-xs font-black uppercase text-slate-600">
                      Aproveitamento:{" "}
                      <span
                        className={
                          aproveitamento >= 50
                            ? "text-emerald-600"
                            : "text-orange-600"
                        }
                      >
                        {aproveitamento}%
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <button
            onClick={() => {
              setConfirmedPlayers(activePlayers.map((p) => p.id));
              setPresenceConfirmMode(true);
            }}
            className="w-full bg-slate-800 text-white py-5 rounded-3xl font-black uppercase italic shadow-xl flex items-center justify-center gap-3 text-lg active:scale-95 transition-transform"
          >
            <CheckCircle2 /> Encerrar e Gravar
          </button>
        </section>
      )}

      {/* Modal Confirmar Presença */}
      {presenceConfirmMode && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 overflow-y-auto max-h-[85vh]">
            <h2
              className={`text-xl font-black italic uppercase mb-2 tracking-tighter ${theme.textMain}`}
            >
              Encerrar Partida
            </h2>
            <p className="text-xs text-slate-400 font-bold uppercase mb-6 tracking-widest">
              Quem compareceu hoje?
            </p>
            <div className="space-y-2 mb-8">
              {peladaPlayers.map((p) => {
                const isConfirmed = confirmedPlayers.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() =>
                      setConfirmedPlayers(
                        isConfirmed
                          ? confirmedPlayers.filter((id) => id !== p.id)
                          : [...confirmedPlayers, p.id]
                      )
                    }
                    className={`w-full p-4 rounded-2xl flex items-center justify-between border-2 transition-all ${
                      isConfirmed
                        ? `${theme.bgLight} ${theme.borderMain}`
                        : "bg-white border-slate-100 opacity-50"
                    }`}
                  >
                    <span className="font-bold text-slate-700">{p.name}</span>
                    {isConfirmed ? (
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
              className={`w-full text-white py-5 rounded-2xl font-black uppercase italic shadow-xl flex items-center justify-center gap-2 ${theme.bgMain} ${theme.bgMainHover}`}
            >
              <UserCheck /> Confirmar e Finalizar
            </button>
            <button
              onClick={() => setPresenceConfirmMode(false)}
              className="w-full text-slate-400 font-bold py-4 tracking-widest mt-2"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// SEPARADOR: FINANCEIRO
// =========================================================================
const FinanceTab = ({ currentPelada, peladaPlayers }) => {
  const { db, appId, showConfirm, theme } = useContext(AppContext);
  const [showExpenses, setShowExpenses] = useState(false);
  const [isEditingFees, setIsEditingFees] = useState(false);
  const [newExpense, setNewExpense] = useState({ description: "", value: "" });
  const [paymentModal, setPaymentModal] = useState(null);

  const financePlayersList = useMemo(
    () => peladaPlayers.filter((p) => p.debt > 0 || p.hasPlayedThisMonth),
    [peladaPlayers]
  );

  const financialStats = useMemo(() => {
    if (!currentPelada) return { totalExpenses: 0, cash: 0, pending: 0 };
    const totalExpenses = (currentPelada.expenses || []).reduce(
      (acc, e) => acc + (parseFloat(e.value) || 0),
      0
    );
    const cash = (parseFloat(currentPelada.currentCash) || 0) - totalExpenses;
    const pending = peladaPlayers.reduce((acc, p) => acc + (p.debt || 0), 0);
    return { totalExpenses, cash, pending };
  }, [peladaPlayers, currentPelada]);

  const addExpense = async () => {
    if (!newExpense.description || !newExpense.value) return;
    const expense = {
      id: Date.now(),
      description: newExpense.description,
      value: parseFloat(newExpense.value),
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
        expenses: [...(currentPelada.expenses || []), expense],
      }
    );
    setNewExpense({ description: "", value: "" });
  };

  const removeExpense = async (expenseId) => {
    showConfirm("Tem a certeza que deseja apagar esta despesa?", async () => {
      const newExpenses = (currentPelada.expenses || []).filter(
        (e) => e.id !== expenseId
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
        { ...currentPelada, expenses: newExpenses }
      );
    });
  };

  const updateFinanceSettings = async (mFee, sFee, cash) => {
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
        monthlyFee: parseFloat(mFee || 0),
        sessionFee: parseFloat(sFee || 0),
        currentCash: parseFloat(cash || 0),
      }
    );
    setIsEditingFees(false);
  };

  const startNewMonth = async () => {
    showConfirm(
      "Tem a certeza? As dívidas inativas sumirão da tela e novas cobranças aplicar-se-ão apenas ao jogar.",
      async () => {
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
            { ...p, hasPlayedThisMonth: false }
          )
        );
        promises.push(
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
        await Promise.all(promises);
        setIsEditingFees(false);
      }
    );
  };

  const handlePaymentConfirm = async () => {
    const amount = parseFloat(paymentModal.amount) || 0;
    const pId = paymentModal.player.id;
    const pUpdate = peladaPlayers.find((p) => p.id === pId);
    if (!pUpdate) return;

    if (paymentModal.mode === "pay") {
      if (amount <= 0) return;
      const newCash = (parseFloat(currentPelada.currentCash) || 0) + amount;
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
        { ...currentPelada, currentCash: newCash }
      );
      const newDebt = Math.max(0, pUpdate.debt - amount);
      await setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "players",
          pId.toString()
        ),
        {
          ...pUpdate,
          debt: newDebt,
          paid: newDebt === 0,
          hasPlayedThisMonth: true,
        }
      );
    } else if (paymentModal.mode === "refund") {
      if (amount <= 0) return;
      const newCash = (parseFloat(currentPelada.currentCash) || 0) - amount;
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
        { ...currentPelada, currentCash: newCash }
      );
      await setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "players",
          pId.toString()
        ),
        {
          ...pUpdate,
          debt: pUpdate.debt + amount,
          paid: false,
          hasPlayedThisMonth: true,
        }
      );
    } else if (paymentModal.mode === "edit") {
      await setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "players",
          pId.toString()
        ),
        {
          ...pUpdate,
          debt: amount,
          paid: amount === 0,
          hasPlayedThisMonth: true,
        }
      );
    }
    setPaymentModal(null);
  };

  const handleRemoveFromCaixa = async () => {
    showConfirm(
      `Remover ${paymentModal.player.name} da lista? A dívida será apagada e o atleta sairá do caixa.`,
      async () => {
        const pId = paymentModal.player.id;
        const pUpdate = peladaPlayers.find((p) => p.id === pId);
        if (!pUpdate) return;
        await setDoc(
          doc(
            db,
            "artifacts",
            appId,
            "public",
            "data",
            "players",
            pId.toString()
          ),
          { ...pUpdate, debt: 0, paid: true, hasPlayedThisMonth: false }
        );
        setPaymentModal(null);
      }
    );
  };

  return (
    <div className="space-y-6 mt-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className={`bg-white p-6 rounded-[2.5rem] shadow-sm border-b-4 ${theme.borderMain}`}
        >
          <p className="text-slate-400 text-[10px] font-black uppercase mb-1">
            Saldo Atual
          </p>
          <p className={`text-3xl font-black italic ${theme.textMain}`}>
            R$ {(financialStats.cash || 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border-b-4 border-b-red-400">
          <p className="text-slate-400 text-[10px] font-black uppercase mb-1">
            Total Saídas
          </p>
          <p className="text-3xl font-black text-red-600 italic">
            R$ {(financialStats.totalExpenses || 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border-b-4 border-b-orange-400">
          <p className="text-slate-400 text-[10px] font-black uppercase mb-1">
            Pendências
          </p>
          <p className="text-3xl font-black text-orange-600 italic">
            R$ {(financialStats.pending || 0).toFixed(2)}
          </p>
        </div>
      </div>

      <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="flex gap-4">
            <button
              onClick={() => setShowExpenses(false)}
              className={`text-xs font-black uppercase transition-all ${
                !showExpenses
                  ? `${theme.textSec} border-b-2 ${theme.borderMain}`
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
                ? `${theme.bgSec} text-white rotate-90`
                : "bg-slate-100 text-slate-400 hover:bg-slate-200"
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
                <label
                  className={`text-[8px] font-black uppercase ${theme.textLight}`}
                >
                  Mensal
                </label>
                <input
                  type="number"
                  id="editMonthly"
                  className="w-full p-3 rounded-xl border-none font-bold text-slate-700"
                  defaultValue={currentPelada?.monthlyFee}
                />
              </div>
              <div>
                <label
                  className={`text-[8px] font-black uppercase ${theme.textLight}`}
                >
                  Avulso
                </label>
                <input
                  type="number"
                  id="editSession"
                  className="w-full p-3 rounded-xl border-none font-bold text-slate-700"
                  defaultValue={currentPelada?.sessionFee}
                />
              </div>
              <div>
                <label
                  className={`text-[8px] font-black uppercase ${theme.textLight}`}
                >
                  Fundo
                </label>
                <input
                  type="number"
                  id="editCash"
                  className={`w-full p-3 rounded-xl border-none font-bold ${theme.textSec}`}
                  defaultValue={currentPelada?.currentCash}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() =>
                  updateFinanceSettings(
                    document.getElementById("editMonthly").value,
                    document.getElementById("editSession").value,
                    document.getElementById("editCash").value
                  )
                }
                className={`flex-1 text-white py-3 rounded-xl font-black uppercase text-xs ${theme.bgSec}`}
              >
                Guardar
              </button>
              <button
                onClick={startNewMonth}
                className="flex-1 bg-orange-500 text-white py-3 rounded-xl font-black uppercase text-xs flex items-center justify-center gap-1"
              >
                <Calendar size={14} /> Virar Mês
              </button>
            </div>
          </div>
        )}

        <div className="divide-y divide-slate-100">
          {!showExpenses ? (
            financePlayersList.length === 0 ? (
              <div className="p-16 text-center text-slate-300 font-black italic uppercase">
                Sem dívidas ou inativos.
              </div>
            ) : (
              [...financePlayersList]
                .sort((a, b) => ((a.debt || 0) === 0 ? 1 : -1))
                .map((player) => {
                  const val = player.debt || 0;
                  const isQuitado = val === 0;
                  return (
                    <div
                      key={player.id}
                      className="p-4 px-6 flex items-center justify-between hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`p-3 rounded-2xl ${
                            isQuitado
                              ? "bg-emerald-100 text-emerald-600"
                              : "bg-red-50 text-red-400"
                          }`}
                        >
                          {isQuitado ? (
                            <CheckCircle2 size={24} />
                          ) : (
                            <XCircle size={24} />
                          )}
                        </div>
                        <div>
                          <h3 className="font-black text-slate-800 uppercase italic text-sm">
                            {player.name}
                          </h3>
                          <p className="text-[9px] font-black uppercase mt-1 opacity-50 tracking-widest">
                            {player.type}{" "}
                            {isQuitado
                              ? "• QUITADO"
                              : `• DEVE: R$ ${val.toFixed(2)}`}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          setPaymentModal({
                            isOpen: true,
                            player,
                            amount: val > 0 ? val : "",
                            mode: "pay",
                          })
                        }
                        className={`px-5 py-2 rounded-2xl text-[10px] font-black ${
                          isQuitado
                            ? "bg-slate-100 text-slate-500"
                            : `${theme.bgMain} text-white`
                        }`}
                      >
                        {isQuitado ? "GERIR" : "PAGAR"}
                      </button>
                    </div>
                  );
                })
            )
          ) : (
            <div className="p-6">
              <div className="flex gap-2 mb-6">
                <input
                  type="text"
                  placeholder="Descrição"
                  className="flex-1 p-3 bg-slate-50 rounded-xl"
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
                  placeholder="Valor"
                  className="w-28 p-3 bg-slate-50 rounded-xl"
                  value={newExpense.value}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, value: e.target.value })
                  }
                />
                <button
                  onClick={addExpense}
                  className="bg-red-500 text-white p-3 px-4 rounded-xl"
                >
                  <Plus />
                </button>
              </div>
              <div className="space-y-3">
                {(currentPelada?.expenses || []).map((exp) => (
                  <div
                    key={exp.id}
                    className="flex justify-between items-center p-4 bg-white rounded-2xl border border-slate-100 shadow-sm"
                  >
                    <p className="font-black text-slate-700 text-sm italic uppercase">
                      {exp.description}
                    </p>
                    <div className="flex items-center gap-4">
                      <span className="font-black text-red-600 italic">
                        R$ {exp.value.toFixed(2)}
                      </span>
                      <button
                        onClick={() => removeExpense(exp.id)}
                        className="text-slate-300 hover:text-red-500"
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

      {/* Modal Pagamento */}
      {paymentModal && paymentModal.isOpen && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8">
            <h2
              className={`text-xl font-black italic uppercase mb-1 ${theme.textMain}`}
            >
              Painel Financeiro
            </h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase mb-6 tracking-widest">
              {paymentModal.player?.name}
            </p>

            <div className="bg-slate-50 p-4 rounded-2xl mb-6 flex justify-between items-center shadow-inner">
              <span className="text-[10px] font-black uppercase text-slate-400">
                Dívida Total:
              </span>
              <span className="text-2xl font-black text-red-500 italic">
                R$ {(paymentModal.player?.debt || 0).toFixed(2)}
              </span>
            </div>

            <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl mb-6">
              {["pay", "refund", "edit"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setPaymentModal({ ...paymentModal, mode })}
                  className={`flex-1 py-2.5 rounded-xl font-black uppercase text-[9px] ${
                    paymentModal.mode === mode
                      ? `bg-white shadow-sm ${theme.textSec}`
                      : `text-slate-400 ${theme.textLightHover}`
                  }`}
                >
                  {mode === "pay"
                    ? "Receber"
                    : mode === "refund"
                    ? "Estornar"
                    : "Ajustar"}
                </button>
              ))}
            </div>

            <input
              type="number"
              className={`w-full p-4 rounded-2xl bg-white border-2 border-slate-100 outline-none font-black text-slate-700 text-lg mb-6 text-center ${theme.ring} transition-all`}
              placeholder="Valor (R$)"
              value={paymentModal.amount || ""}
              onChange={(e) =>
                setPaymentModal({ ...paymentModal, amount: e.target.value })
              }
            />
            <button
              onClick={handlePaymentConfirm}
              className={`w-full text-white py-4 rounded-2xl font-black uppercase italic mb-2 ${theme.bgMain}`}
            >
              Confirmar
            </button>
            <button
              onClick={() => setPaymentModal(null)}
              className="w-full text-slate-400 font-bold py-2 uppercase tracking-widest text-[10px]"
            >
              Cancelar
            </button>

            <div className="mt-4 pt-4 border-t border-slate-100 text-center">
              <button
                onClick={handleRemoveFromCaixa}
                className="text-red-400 font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-1 mx-auto hover:text-red-600 transition-colors"
              >
                <Trash2 size={12} /> Remover Atleta do Caixa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// SEPARADOR: RANKING & HISTÓRICO
// =========================================================================
const RankingAndHistoryTabs = ({ currentPelada, peladaPlayers, activeTab }) => {
  const { theme } = useContext(AppContext);
  const [rankingFilter, setRankingFilter] = useState("all");

  const availableMonths = useMemo(() => {
    if (!currentPelada?.history) return [];
    return [
      ...new Set(
        currentPelada.history
          .map((h) => {
            const parts = (h.date || "").split("/");
            return parts.length >= 3 ? `${parts[1]}/${parts[2]}` : null;
          })
          .filter(Boolean)
      ),
    ];
  }, [currentPelada?.history]);

  const processedRanking = useMemo(() => {
    let stats = {};
    peladaPlayers.forEach((p) => {
      stats[p.id] = {
        id: p.id,
        name: p.name,
        wins: 0,
        matches: 0,
        gender: p.gender,
      };
    });
    if (!currentPelada?.history) return [];

    currentPelada.history.forEach((session) => {
      const parts = (session.date || "").split("/");
      if (parts.length < 3) return;
      if (
        rankingFilter !== "all" &&
        rankingFilter !== `${parts[1]}/${parts[2]}`
      )
        return;

      (session.teams || []).forEach((team) => {
        (team.players || []).forEach((playerName) => {
          const player = peladaPlayers.find((p) => p.name === playerName);
          if (player && stats[player.id]) {
            stats[player.id].wins += team.wins || 0;
            if ((session.confirmedIds || []).includes(player.id)) {
              stats[player.id].matches +=
                team.matches !== undefined ? team.matches : 1;
            }
          }
        });
      });
    });

    Object.values(stats).forEach((s) => {
      s.aprov = s.matches > 0 ? s.wins / s.matches : 0;
    });

    return Object.values(stats).sort(
      (a, b) => b.wins - a.wins || b.aprov - a.aprov || b.matches - a.matches
    );
  }, [currentPelada?.history, rankingFilter, peladaPlayers]);

  if (activeTab === "ranking") {
    return (
      <div className="space-y-6 mt-4 animate-in fade-in duration-500">
        <section
          className={`p-8 rounded-[2.5rem] shadow-xl text-white relative overflow-hidden ${theme.bgMain}`}
        >
          <Trophy className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 rotate-12" />
          <div className="relative z-10">
            <h2 className="text-2xl font-black italic uppercase tracking-tighter">
              Ranking Global
            </h2>
            <div
              className={`flex items-center gap-3 mt-6 p-2 rounded-2xl border ${theme.bgSecHalf} ${theme.borderSecHalf}`}
            >
              <Filter size={16} className="text-white/70 ml-2" />
              <select
                className="bg-transparent text-sm font-black uppercase outline-none flex-1 text-white/90"
                value={rankingFilter}
                onChange={(e) => setRankingFilter(e.target.value)}
              >
                <option value="all" className="text-slate-900">
                  Histórico Total
                </option>
                {availableMonths.map((m) => (
                  <option key={m} value={m} className="text-slate-900">
                    Mês: {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="space-y-3 px-2">
          {processedRanking.length === 0 ? (
            <div className="py-20 text-center text-slate-300 font-black uppercase italic">
              Sem dados de partidas
            </div>
          ) : (
            processedRanking.map((atleta, idx) => (
              <div
                key={atleta.id}
                className={`bg-white p-4 rounded-3xl border border-slate-200 flex items-center justify-between shadow-sm ${
                  idx === 0 ? "border-yellow-400 ring-4 ring-yellow-400/10" : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black italic text-lg ${
                      idx === 0
                        ? "bg-yellow-400 text-white"
                        : idx === 1
                        ? "bg-slate-300 text-white"
                        : idx === 2
                        ? "bg-orange-300 text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-xs ${
                      atleta.gender === "M" ? "bg-blue-400" : "bg-pink-400"
                    }`}
                  >
                    {atleta.name[0]}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-800 text-sm uppercase italic leading-none">
                      {atleta.name}
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic">
                      {atleta.matches} Partidas
                    </p>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <div className="flex items-center gap-1">
                    <TrendingUp size={14} className="text-emerald-500" />
                    <span className="text-xl font-black text-emerald-600 tracking-tighter italic">
                      {atleta.wins}
                    </span>
                  </div>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
                    Vitórias
                  </p>
                  <p
                    className={`text-[9px] font-bold uppercase tracking-widest mt-1 px-2 py-0.5 rounded-md ${theme.bgLight} ${theme.textSec}`}
                  >
                    {atleta.matches > 0 ? Math.round(atleta.aprov * 100) : 0}%
                    Aprov
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // Histórico
  return (
    <div className="space-y-6 mt-4 animate-in slide-in-from-bottom-4 duration-500">
      <div className="px-4 flex justify-between items-center">
        <h2 className="text-xl font-black italic uppercase tracking-tighter text-slate-800">
          Sessões Passadas
        </h2>
        <History className="text-slate-200" />
      </div>
      {!currentPelada?.history || currentPelada.history.length === 0 ? (
        <div className="py-24 text-center text-slate-300 font-black uppercase tracking-widest italic opacity-50">
          Sem Histórico
        </div>
      ) : (
        currentPelada.history.map((item) => (
          <section
            key={item.id}
            className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden mb-4"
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
              <span className="text-[8px] font-black uppercase bg-white/20 px-3 py-1 rounded-full tracking-widest">
                {(item.confirmedIds || []).length} Craques
              </span>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex justify-around bg-slate-50 p-4 rounded-[2rem] border border-slate-100 shadow-inner">
                {(item.teams || []).map((t, idx) => {
                  const matches = t.matches !== undefined ? t.matches : 1;
                  const aprov =
                    matches > 0 ? Math.round((t.wins / matches) * 100) : 0;
                  return (
                    <div key={idx} className="text-center">
                      <p className="text-[9px] font-black text-slate-400 uppercase mb-1 italic">
                        Equipa {idx + 1}
                      </p>
                      <p
                        className={`text-3xl font-black italic tracking-tighter ${theme.textMain}`}
                      >
                        {t.wins}{" "}
                        <span className="text-sm text-slate-400">
                          / {matches}
                        </span>
                      </p>
                      <p
                        className={`text-[8px] font-bold uppercase mt-1 leading-none mb-2 ${theme.textLight}`}
                      >
                        Vit. / Part.
                      </p>
                      <span
                        className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase ${
                          aprov >= 50
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {aprov}%
                      </span>
                    </div>
                  );
                })}
              </div>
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

  const isOwner = currentPelada?.ownerId === user?.uid;
  const currentSport = currentPelada?.sport || "futebol";

  const copyInviteCode = () => {
    if (currentPelada?.inviteCode) {
      navigator.clipboard.writeText(currentPelada.inviteCode);
      showAlert("Código copiado para a área de transferência!");
    }
  };

  const handleDeletePelada = () => {
    if (!isOwner) {
      showAlert("Apenas o criador original pode apagar este grupo.");
      return;
    }
    showConfirm(
      "Isto apagará o grupo e todos os dados de forma permanente. Tem a certeza?",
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
        const promises = peladaPlayers.map((p) =>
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
        await Promise.all(promises);
        setView("pelada-list");
      }
    );
  };

  const handleChangeSport = async (newSport) => {
    if (currentSport === newSport) return;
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
      { ...currentPelada, sport: newSport }
    );
    showAlert(`Desporto alterado para ${newSport.toUpperCase()}!`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-28 font-sans">
      <header
        className={`text-white p-6 shadow-xl sticky top-0 z-20 ${theme.bgMain} transition-colors duration-500`}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => setView("pelada-list")}
            className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="text-center flex flex-col items-center">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black italic tracking-tighter uppercase">
                {currentPelada?.name || "Grupo"}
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
              MODO: {(currentPelada?.sport || "futebol").toUpperCase()}
            </span>
          </div>
          <div className="w-10"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4">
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

      {/* MODAL CONFIGURAÇÕES DO GRUPO */}
      {isSportSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h3
                className={`font-black italic uppercase tracking-widest ${theme.textMain}`}
              >
                Definições
              </h3>
              <button
                onClick={() => setIsSportSettingsOpen(false)}
                className="text-slate-300 hover:text-slate-500 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div
              className={`border-2 border-dashed rounded-[2rem] p-6 text-center mb-6 ${theme.bgLight} ${theme.borderLight}`}
            >
              <h4
                className={`text-[10px] font-black uppercase tracking-widest mb-2 ${theme.textLight}`}
              >
                Convida os teus amigos
              </h4>
              <div className="bg-white p-4 rounded-xl flex items-center justify-between shadow-sm border border-slate-50">
                <span
                  className={`font-black text-2xl tracking-[0.2em] ${theme.textMain}`}
                >
                  {currentPelada?.inviteCode || "------"}
                </span>
                <button
                  onClick={copyInviteCode}
                  className={`p-3 rounded-lg transition-colors ${theme.bgLight} ${theme.textSec} ${theme.bgSecHover} hover:text-white`}
                >
                  <Copy size={18} />
                </button>
              </div>
              <p className="text-[9px] font-bold text-slate-400 mt-3 leading-tight px-2">
                Eles devem usar este código na opção "Entrar com Código".
              </p>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl mb-6 border border-slate-100">
              <div className="flex items-center gap-3">
                {showRatings ? (
                  <Eye className={theme.textLight} size={18} />
                ) : (
                  <EyeOff className="text-slate-400" size={18} />
                )}
                <span className="text-sm font-bold text-slate-700">
                  Ver Notas dos Atletas
                </span>
              </div>
              <button
                onClick={() => setShowRatings(!showRatings)}
                className={`w-12 h-6 rounded-full relative transition-colors ${
                  showRatings ? `${theme.bgSec} shadow-inner` : "bg-slate-300"
                }`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                    showRatings ? "left-7" : "left-1"
                  }`}
                ></div>
              </button>
            </div>

            {isOwner && (
              <div className="mb-6 animate-in fade-in">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-2 px-2 tracking-widest">
                  Alterar Desporto
                </p>
                <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl">
                  <button
                    onClick={() => handleChangeSport("futebol")}
                    className={`flex-1 py-2.5 rounded-xl font-black uppercase text-[10px] transition-all flex items-center justify-center gap-2 ${
                      currentSport === "futebol"
                        ? "bg-white shadow-sm text-emerald-600"
                        : "text-slate-400 hover:text-emerald-500"
                    }`}
                  >
                    <SoccerBall size={14} /> Futebol
                  </button>
                  <button
                    onClick={() => handleChangeSport("volei")}
                    className={`flex-1 py-2.5 rounded-xl font-black uppercase text-[10px] transition-all flex items-center justify-center gap-2 ${
                      currentSport === "volei"
                        ? "bg-white shadow-sm text-indigo-600"
                        : "text-slate-400 hover:text-indigo-500"
                    }`}
                  >
                    <Volleyball size={14} /> Vôlei
                  </button>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setIsSportSettingsOpen(false)}
                className={`flex-1 text-white py-4 rounded-xl font-black uppercase text-xs shadow-lg transition-all active:scale-95 ${theme.bgMain}`}
              >
                Fechar
              </button>
              {isOwner && (
                <button
                  onClick={handleDeletePelada}
                  className="bg-red-50 text-red-500 py-4 px-4 rounded-xl shadow-sm hover:bg-red-500 hover:text-white transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md border border-slate-200 p-2 flex justify-around items-center shadow-2xl z-[20] rounded-full w-[94%] max-w-md">
        {[
          { id: "jogadores", icon: Users },
          { id: "times", icon: Shuffle },
          { id: "financeiro", icon: DollarSign },
          { id: "ranking", icon: Trophy },
          { id: "historico", icon: History },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`p-3 rounded-full transition-all ${
              activeTab === tab.id
                ? `${theme.bgMain} text-white shadow-lg scale-110`
                : `text-slate-400 ${theme.textLightHover}`
            }`}
          >
            <tab.icon size={22} />
          </button>
        ))}
      </nav>
    </div>
  );
};

// =========================================================================
// APP PRINCIPAL (PROVIDER + ROUTER)
// =========================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [allPeladas, setAllPeladas] = useState([]);
  const [players, setPlayers] = useState([]);

  const [view, setView] = useState("pelada-list");
  const [selectedPeladaId, setSelectedPeladaId] = useState(null);
  const [inviteCodeInput, setInviteCodeInput] = useState("");

  const [showRatings, setShowRatings] = useState(false);
  const [alertModal, setAlertModal] = useState({ isOpen: false, message: "" });
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    message: "",
    onConfirm: null,
  });
  const [isNewPeladaModalOpen, setIsNewPeladaModalOpen] = useState(false);
  const [newPeladaData, setNewPeladaData] = useState({
    name: "",
    monthlyFee: "50",
    sessionFee: "20",
    currentCash: "0",
    sport: "futebol",
  });

  const peladas = useMemo(
    () => allPeladas.filter((p) => (p.members || []).includes(user?.uid)),
    [allPeladas, user]
  );

  const currentPelada = peladas.find((p) => p.id === selectedPeladaId);

  const peladaPlayers = useMemo(
    () => players.filter((p) => p.peladaId === selectedPeladaId),
    [players, selectedPeladaId]
  );

  // NOVO: SISTEMA DE CORES DINÂMICAS E PROTEÇÃO CONTRA GRUPOS ANTIGOS (SEM DESPORTO)
  const theme = useMemo(() => {
    // Agora se o grupo não tiver desporto guardado, ele assume que é Futebol
    const sport = currentPelada?.sport || "futebol";
    const isFut = sport === "futebol";

    return {
      bgMain: isFut ? "bg-emerald-700" : "bg-indigo-700",
      bgMainHover: isFut ? "hover:bg-emerald-800" : "hover:bg-indigo-800",
      bgSec: isFut ? "bg-emerald-600" : "bg-indigo-600",
      bgSecHover: isFut ? "hover:bg-emerald-700" : "hover:bg-indigo-700",
      bgLight: isFut ? "bg-emerald-50" : "bg-indigo-50",
      borderLight: isFut ? "border-emerald-100" : "border-indigo-100",
      borderMain: isFut ? "border-emerald-500" : "border-indigo-500",
      textMain: isFut ? "text-emerald-700" : "text-indigo-700",
      textSec: isFut ? "text-emerald-600" : "text-indigo-600",
      textLight: isFut ? "text-emerald-400" : "text-indigo-400",
      badge: isFut ? "bg-emerald-500/50" : "bg-indigo-500/50",
      ring: isFut
        ? "focus-within:border-emerald-200"
        : "focus-within:border-indigo-200",
      bgSecHalf: isFut ? "bg-emerald-600/50" : "bg-indigo-600/50",
      borderSecHalf: isFut ? "border-emerald-500/30" : "border-indigo-500/30",
      textLightHover: isFut
        ? "hover:text-emerald-600"
        : "hover:text-indigo-600",
    };
  }, [currentPelada?.sport]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoadingAuth(false);
      if (u && view === "splash") setView("pelada-list");
    });

    if (typeof __initial_auth_token !== "undefined" && __initial_auth_token) {
      signInWithCustomToken(auth, __initial_auth_token).catch(console.error);
    }

    return () => unsub();
  }, [view]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (!email || !password) {
      setAuthError("Preenche e-mail e palavra-passe.");
      return;
    }

    try {
      if (authMode === "login") {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password"
      )
        setAuthError("Email ou palavra-passe incorretos.");
      else if (err.code === "auth/email-already-in-use")
        setAuthError("Este e-mail já tem conta.");
      else if (err.code === "auth/weak-password")
        setAuthError("A palavra-passe deve ter pelo menos 6 caracteres.");
      else setAuthError("Ocorreu um erro. Verifica as credenciais.");
    }
  };

  const handleRecuperarSenha = async () => {
    if (!email) {
      setAuthError("Por favor, digite o seu e-mail no campo acima primeiro.");
      return;
    }
    setAuthError("");

    try {
      await sendPasswordResetEmail(auth, email);
      showAlert(`Link de recuperação enviado para: ${email}`);
    } catch (err) {
      if (err.code === "auth/user-not-found") {
        setAuthError("Este e-mail não está cadastrado.");
      } else {
        setAuthError("Erro ao enviar: " + err.message);
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setView("pelada-list");
  };

  useEffect(() => {
    if (!user) return;
    const unsubPeladas = onSnapshot(
      collection(db, "artifacts", appId, "public", "data", "peladas"),
      (snap) => setAllPeladas(snap.docs.map((d) => d.data()))
    );
    const unsubPlayers = onSnapshot(
      collection(db, "artifacts", appId, "public", "data", "players"),
      (snap) => setPlayers(snap.docs.map((d) => d.data()))
    );
    return () => {
      unsubPeladas();
      unsubPlayers();
    };
  }, [user, appId, db]);

  const showAlert = (message) => setAlertModal({ isOpen: true, message });
  const showConfirm = (message, onConfirm) =>
    setConfirmModal({ isOpen: true, message, onConfirm });

  const createPelada = async () => {
    if (!newPeladaData.name || !user) return;
    const newP = {
      id: Date.now(),
      name: newPeladaData.name,
      sport: newPeladaData.sport,
      monthlyFee: parseFloat(newPeladaData.monthlyFee || 0),
      sessionFee: parseFloat(newPeladaData.sessionFee || 0),
      currentCash: parseFloat(newPeladaData.currentCash || 0),
      expenses: [],
      history: [],
      ownerId: user.uid,
      members: [user.uid],
      inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
    };
    await setDoc(
      doc(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "peladas",
        newP.id.toString()
      ),
      newP
    );
    setIsNewPeladaModalOpen(false);
    setNewPeladaData({
      name: "",
      monthlyFee: "50",
      sessionFee: "20",
      currentCash: "0",
      sport: "futebol",
    });
  };

  const joinPeladaWithCode = async () => {
    const code = inviteCodeInput.trim().toUpperCase();
    const target = allPeladas.find((p) => p.inviteCode === code);
    if (target) {
      if (!(target.members || []).includes(user.uid)) {
        await setDoc(
          doc(
            db,
            "artifacts",
            appId,
            "public",
            "data",
            "peladas",
            target.id.toString()
          ),
          { ...target, members: [...(target.members || []), user.uid] }
        );
        showAlert(`Entraste no grupo ${target.name}!`);
      } else showAlert("Já fazes parte deste grupo!");
      setInviteCodeInput("");
    } else showAlert("Código Inválido.");
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-white text-center">
        <Loader2 size={64} className="animate-spin text-yellow-400 mb-6" />
        <h1 className="text-2xl font-black italic uppercase tracking-widest">
          A Carregar...
        </h1>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl p-8 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600"></div>
          <Trophy size={48} className="text-yellow-400 mx-auto mb-4" />
          <h1 className="text-2xl font-black italic uppercase text-center text-slate-800 mb-1 tracking-tighter">
            Pelada Manager
          </h1>
          <p className="text-xs text-center text-slate-400 font-bold uppercase mb-8 tracking-widest flex items-center justify-center gap-1">
            <Lock size={12} /> Acesso Restrito
          </p>

          {authError && (
            <div className="bg-red-50 text-red-500 p-3 rounded-xl text-xs font-bold mb-6 text-center shadow-sm animate-in fade-in">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="text-[10px] font-black uppercase text-indigo-400 ml-2 tracking-widest">
                E-mail
              </label>
              <input
                type="email"
                required
                className="w-full mt-1 px-4 py-3 rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-medium text-slate-700 focus:border-indigo-400 transition-colors"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teu@email.com"
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-indigo-400 ml-2 tracking-widest">
                Palavra-passe
              </label>
              <input
                type="password"
                required={authMode === "register"}
                className="w-full mt-1 px-4 py-3 rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-medium text-slate-700 focus:border-indigo-400 transition-colors"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase italic shadow-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 mt-4"
            >
              {authMode === "login" ? (
                <>
                  <LogIn size={18} /> Entrar
                </>
              ) : (
                <>
                  <Users size={18} /> Criar Conta
                </>
              )}
            </button>

            {authMode === "login" && (
              <div className="text-center mt-3 animate-in fade-in">
                <button
                  type="button"
                  onClick={handleRecuperarSenha}
                  className="text-[11px] font-bold text-indigo-400 hover:text-indigo-600 transition-colors uppercase tracking-wider"
                >
                  Esqueci-me da palavra-passe
                </button>
              </div>
            )}
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <button
              onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setAuthError("");
              }}
              className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
            >
              {authMode === "login"
                ? "Ainda não tens conta? Regista-te"
                : "Já tens conta? Faz login"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const contextValue = {
    user,
    db,
    appId,
    showAlert,
    showConfirm,
    showRatings,
    setShowRatings,
    theme,
    // NOVO: Passar globalmente se estamos no Vôlei para evitar qualquer falha nos textos
    isVolley: (currentPelada?.sport || "futebol") === "volei",
  };

  return (
    <AppContext.Provider value={contextValue}>
      {/* MODAIS GLOBAIS */}
      {alertModal.isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 text-center">
            <h2
              className={`text-xl font-black italic uppercase mb-4 ${theme.textMain}`}
            >
              Aviso
            </h2>
            <p className="text-sm font-medium text-slate-600 mb-8">
              {alertModal.message}
            </p>
            <button
              onClick={() => setAlertModal({ isOpen: false, message: "" })}
              className={`w-full text-white py-4 rounded-2xl font-black uppercase text-xs shadow-md ${theme.bgSec}`}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 text-center">
            <AlertTriangle className="mx-auto text-orange-500 mb-4" size={48} />
            <h2
              className={`text-xl font-black italic uppercase mb-4 ${theme.textMain}`}
            >
              Confirmar
            </h2>
            <p className="text-sm font-medium text-slate-600 mb-8">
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
                className="flex-1 bg-slate-100 text-slate-500 py-4 rounded-2xl font-black uppercase text-xs hover:bg-slate-200"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (confirmModal.onConfirm) confirmModal.onConfirm();
                  setConfirmModal({
                    isOpen: false,
                    message: "",
                    onConfirm: null,
                  });
                }}
                className={`flex-1 text-white py-4 rounded-2xl font-black uppercase text-xs shadow-md ${theme.bgSec} ${theme.bgSecHover}`}
              >
                Sim
              </button>
            </div>
          </div>
        </div>
      )}

      {isNewPeladaModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8">
            <h2
              className={`text-xl font-black italic uppercase mb-6 ${theme.textMain}`}
            >
              Novo Grupo
            </h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Nome do Grupo"
                className={`w-full px-5 py-3 rounded-2xl bg-slate-50 outline-none font-medium text-slate-700 border-2 border-transparent transition-all ${theme.ring}`}
                value={newPeladaData.name}
                onChange={(e) =>
                  setNewPeladaData({ ...newPeladaData, name: e.target.value })
                }
              />

              <div className="flex gap-3">
                <button
                  onClick={() =>
                    setNewPeladaData({ ...newPeladaData, sport: "futebol" })
                  }
                  className={`flex-1 py-3 rounded-2xl font-black uppercase text-xs transition-all flex items-center justify-center gap-2 ${
                    newPeladaData.sport === "futebol"
                      ? "bg-emerald-600 text-white shadow-md"
                      : "bg-slate-50 text-slate-400 border border-slate-100"
                  }`}
                >
                  <SoccerBall size={16} /> Futebol
                </button>
                <button
                  onClick={() =>
                    setNewPeladaData({ ...newPeladaData, sport: "volei" })
                  }
                  className={`flex-1 py-3 rounded-2xl font-black uppercase text-xs transition-all flex items-center justify-center gap-2 ${
                    newPeladaData.sport === "volei"
                      ? "bg-indigo-600 text-white shadow-md"
                      : "bg-slate-50 text-slate-400 border border-slate-100"
                  }`}
                >
                  <Volleyball size={16} /> Vôlei
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    className={`text-[10px] font-black uppercase px-2 ${theme.textLight}`}
                  >
                    Mensalidade (R$)
                  </label>
                  <input
                    type="number"
                    className={`w-full px-4 py-3 rounded-2xl bg-slate-50 outline-none font-medium text-slate-700 border-2 border-transparent transition-all ${theme.ring}`}
                    value={newPeladaData.monthlyFee}
                    onChange={(e) =>
                      setNewPeladaData({
                        ...newPeladaData,
                        monthlyFee: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label
                    className={`text-[10px] font-black uppercase px-2 ${theme.textLight}`}
                  >
                    Avulso (R$)
                  </label>
                  <input
                    type="number"
                    className={`w-full px-4 py-3 rounded-2xl bg-slate-50 outline-none font-medium text-slate-700 border-2 border-transparent transition-all ${theme.ring}`}
                    value={newPeladaData.sessionFee}
                    onChange={(e) =>
                      setNewPeladaData({
                        ...newPeladaData,
                        sessionFee: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <button
                onClick={createPelada}
                className={`w-full text-white py-4 rounded-2xl font-black uppercase italic shadow-md mt-4 transition-colors ${theme.bgMain} ${theme.bgMainHover}`}
              >
                Criar Grupo
              </button>
              <button
                onClick={() => setIsNewPeladaModalOpen(false)}
                className="w-full text-slate-400 font-bold py-2 uppercase tracking-widest text-[10px]"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TELA DE SPLASH - NEUTRA (DARK) PARA DESTACAR AS CORES */}
      {view === "splash" && (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-white text-center">
          <Trophy size={90} className="text-yellow-400 animate-bounce mb-8" />
          <h1 className="text-4xl font-black mb-2 italic uppercase">
            PELADA MANAGER
          </h1>
          <p className="text-slate-400 mb-12 font-bold flex items-center justify-center gap-2">
            <Lock size={16} /> Sessão Segura Ativa
          </p>
          <div className="grid grid-cols-1 gap-5 w-full max-w-sm">
            <button
              onClick={() => {
                setView("pelada-list");
              }}
              className="group bg-emerald-600 hover:bg-emerald-500 text-white py-5 rounded-3xl font-black text-xl flex items-center justify-between px-8 shadow-2xl active:scale-95 transition-all border border-emerald-500"
            >
              <span>Futebol</span> <SoccerBall size={32} />
            </button>
            <button
              onClick={() => {
                setView("pelada-list");
              }}
              className="group bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-3xl font-black text-xl flex items-center justify-between px-8 shadow-2xl active:scale-95 transition-all border border-indigo-500"
            >
              <span>Vôlei</span> <Volleyball size={32} />
            </button>
          </div>
          <button
            onClick={handleLogout}
            className="mt-12 text-slate-500 font-bold uppercase tracking-widest text-xs hover:text-white transition-colors"
          >
            Terminar Sessão
          </button>
        </div>
      )}

      {/* LISTA DE GRUPOS - A COR DO TOPO MUDA CONFORME A ESCOLHA ACIMA! */}
      {view === "pelada-list" && (
        <div className="min-h-screen bg-slate-50 pb-20 font-sans text-slate-800">
          <header
            className={`p-6 text-white shadow-xl flex items-center justify-between sticky top-0 z-10 transition-colors duration-500 ${theme.bgMain}`}
          >
            <div className="w-10"></div>
            <h1 className="text-xl font-black italic uppercase tracking-tight">
              MEUS GRUPOS
            </h1>
            <button
              onClick={handleLogout}
              className="bg-white/10 p-2 rounded-xl hover:bg-white/20 transition-all"
              title="Sair da Conta"
            >
              <LogIn className="rotate-180" size={20} />
            </button>
          </header>

          <main className="max-w-2xl mx-auto p-4 mt-4">
            <div
              className={`p-6 rounded-[2rem] border-2 border-dashed mb-8 text-center flex flex-col items-center transition-colors duration-500 ${theme.bgLight} ${theme.borderLight}`}
            >
              <Share2 className={`mb-2 ${theme.textLight}`} size={32} />
              <h3
                className={`font-black uppercase italic mb-4 ${theme.textMain}`}
              >
                Foste convidado?
              </h3>
              <div className="flex gap-2 w-full">
                <input
                  type="text"
                  placeholder="Código (Ex: A1B2C3)"
                  className="flex-1 p-3 rounded-xl uppercase text-center font-black"
                  maxLength={6}
                  value={inviteCodeInput}
                  onChange={(e) => setInviteCodeInput(e.target.value)}
                />
                <button
                  onClick={joinPeladaWithCode}
                  className={`text-white px-6 rounded-xl font-black uppercase text-xs transition-colors ${theme.bgSec}`}
                >
                  Entrar
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center px-2 mb-6 border-t border-slate-200 pt-8">
              <h2 className="text-xl font-black italic text-slate-800 uppercase">
                Grupos Salvos
              </h2>
              <button
                onClick={() => setIsNewPeladaModalOpen(true)}
                className={`text-white p-4 rounded-3xl shadow-xl hover:scale-105 active:scale-95 transition-all ${theme.bgMain}`}
              >
                <Plus size={24} />
              </button>
            </div>

            <div className="space-y-4">
              {peladas.map((p) => {
                // Previne grupos antigos de quebrarem o layout
                const pSport = p.sport || "futebol";
                const isVolei = pSport === "volei";

                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSelectedPeladaId(p.id);
                      setView("manage");
                    }}
                    className={`bg-white p-6 rounded-[2rem] shadow-sm border flex items-center justify-between cursor-pointer transition-colors duration-300 ${theme.borderLight} hover:border-slate-300`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`p-4 rounded-2xl shadow-inner ${
                          isVolei
                            ? "bg-indigo-50 text-indigo-600"
                            : "bg-emerald-50 text-emerald-600"
                        }`}
                      >
                        {isVolei ? (
                          <Volleyball size={24} />
                        ) : (
                          <SoccerBall size={24} />
                        )}
                      </div>
                      <div>
                        <h3 className="font-black text-slate-800 text-lg uppercase italic">
                          {p.name}
                        </h3>
                        <p className="text-[9px] text-slate-400 font-black uppercase mt-1">
                          {(p.members || []).length} Membros
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="text-slate-300" />
                  </div>
                );
              })}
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
