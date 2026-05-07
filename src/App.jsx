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
  RotateCcw,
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
                    {(player.name || "?")[0]}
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
// SEPARADOR: EQUIPAS E SORTEIO (AGORA COM "RECONHECIMENTO DE CRAQUES")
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

  useEffect(() => {
    if (currentPelada?.activeMatch) {
      const am = currentPelada.activeMatch;
      try {
        const parsedTeams =
          typeof am.generatedTeams === "string"
            ? JSON.parse(am.generatedTeams)
            : am.generatedTeams || [];
        setGeneratedTeams(parsedTeams);
      } catch (e) {
        setGeneratedTeams([]);
      }
      setTeamWins(am.teamWins || {});
      setTeamMatches(am.teamMatches || {});
      setIsMatchActive(true);
    } else {
      setIsMatchActive(false);
      setGeneratedTeams([]);
    }
  }, [currentPelada?.activeMatch]);

  const activePlayers = peladaPlayers.filter((p) => p.isPlayingToday !== false);

  const syncMatchToCloud = async (newWins, newMatches, teams) => {
    const teamsToStore = teams || generatedTeams;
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
            teamWins: newWins || teamWins,
            teamMatches: newMatches || teamMatches,
            lastUpdate: Date.now(),
          },
        }
      );
    } catch (err) {
      showAlert("Erro ao salvar progresso.");
    }
  };

  // NOVA LÓGICA DE SORTEIO: CRAQUES SÃO SEPARADOS POR FORÇA BRUTA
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

    // Aumentamos para 10.000 sorteios para garantir a melhor separação
    for (let i = 0; i < 10000; i++) {
      let pool = [...activePlayers].sort(() => Math.random() - 0.5);
      let currentTeams = Array.from({ length: numTeams }, () => []);

      for (let t = 0; t < numTeams; t++) {
        currentTeams[t] = pool.splice(0, playersPerTeam);
      }

      let totalSkills = [];
      let starCounts = [];
      let womenCounts = [];
      let specCounts = [];

      currentTeams.forEach((team) => {
        let skill = 0,
          women = 0,
          specs = 0,
          stars = 0;
        team.forEach((p) => {
          skill += p.rating || 3;
          if (p.gender === "F") women++;
          if (p.isSpecial) specs++;
          // AQUI: Apenas nota 5 é considerado "Craque Supremo" para separação obrigatória
          if (p.rating >= 5) stars++;
        });
        totalSkills.push(skill);
        starCounts.push(stars);
        womenCounts.push(women);
        specCounts.push(specs);
      });

      const skillDiff = Math.max(...totalSkills) - Math.min(...totalSkills);
      const starsDiff = Math.max(...starCounts) - Math.min(...starCounts);
      const genderDiff = Math.max(...womenCounts) - Math.min(...womenCounts);
      const specDiff = Math.max(...specCounts) - Math.min(...specCounts);

      // FÓRMULA DE PENALIZAÇÃO EXTREMA:
      // Se um time tiver 2 craques nota 5 e outro tiver 0, a penalização é de 1 MILHÃO.
      // Isso obriga o sistema a nunca escolher essa opção se houver outra melhor.
      const penalty =
        skillDiff * 500 +
        starsDiff * 1000000 +
        genderDiff * 100 +
        specDiff * 200;

      if (penalty < minPenalty) {
        minPenalty = penalty;
        bestTeams = currentTeams;
        bestLeftovers = pool;
      }

      if (penalty === 0) break;
    }

    setGeneratedTeams(bestTeams);
    setLeftoverPlayers(bestLeftovers);

    const initialWins = {};
    const initialMatches = {};
    bestTeams.forEach((_, i) => {
      initialWins[i] = 0;
      initialMatches[i] = 0;
    });
    setTeamWins(initialWins);
    setTeamMatches(initialMatches);
  };

  const startMatch = async () => {
    try {
      await syncMatchToCloud(teamWins, teamMatches, generatedTeams);
      setIsMatchActive(true);
    } catch (e) {
      showAlert("Erro ao iniciar a partida.");
    }
  };

  const cancelMatch = async () => {
    showConfirm("Desejas cancelar o sorteio atual?", async () => {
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
      setGeneratedTeams([]);
      setIsMatchActive(false);
    });
  };

  const updateWins = (idx, delta) => {
    const newWins = {
      ...teamWins,
      [idx]: Math.max(0, (teamWins[idx] || 0) + delta),
    };
    setTeamWins(newWins);
    syncMatchToCloud(newWins, teamMatches);
  };

  const updateMatches = (idx, delta) => {
    const newMatches = {
      ...teamMatches,
      [idx]: Math.max(0, (teamMatches[idx] || 0) + delta),
    };
    setTeamMatches(newMatches);
    syncMatchToCloud(teamWins, newMatches);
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
          activeMatch: null,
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
        let novaDivida = p.debt || 0;
        if (p.admStatus !== "adm-isento") {
          if (p.type === "avulso") novaDivida += currentPelada?.sessionFee || 0;
          else if (p.type === "mensalista" && !p.hasPlayedThisMonth)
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
            Sortear Equipas
          </h2>
          <p className="text-xs text-slate-400 font-bold uppercase mb-8 italic">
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
                  className={`w-10 h-10 rounded-full bg-white font-black shadow-sm ${theme.textSec}`}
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
                  className={`w-10 h-10 rounded-full bg-white font-black shadow-sm ${theme.textSec}`}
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
                          Nota: {team.reduce((a, b) => a + (b.rating || 0), 0)}
                        </span>
                      )}
                    </div>
                    <div className="p-4 space-y-2">
                      {team.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/50"
                        >
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 italic uppercase">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                p.gender === "F" ? "bg-pink-400" : "bg-blue-400"
                              }`}
                            ></div>
                            {p.name}
                          </div>
                          {p.rating >= 5 && (
                            <Star
                              size={10}
                              className="fill-yellow-400 text-yellow-400"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={startMatch}
                className="w-full bg-emerald-600 text-white py-5 rounded-3xl font-black uppercase italic shadow-xl flex items-center justify-center gap-3 text-xl hover:scale-105 active:scale-95 transition-all"
              >
                <Play size={24} /> Iniciar Pelada
              </button>
            </div>
          )}
        </section>
      ) : (
        <section
          className={`bg-white p-4 md:p-8 rounded-[2.5rem] shadow-sm border mt-4 text-center ${theme.borderMain}`}
        >
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div>
            <span className="text-[10px] font-black uppercase italic text-red-500 tracking-widest">
              Partida Salva na Nuvem ☁️
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {generatedTeams.map((team, idx) => {
              const wins = teamWins[idx] || 0;
              const matches = teamMatches[idx] || 0;
              const aproveitamento =
                matches > 0 ? Math.round((wins / matches) * 100) : 0;
              return (
                <div
                  key={idx}
                  className={`p-6 rounded-[2rem] border-2 flex flex-col items-center overflow-hidden ${theme.bgLight} ${theme.borderLight}`}
                >
                  <span
                    className={`text-[10px] font-black uppercase mb-4 ${theme.textLight}`}
                  >
                    Equipa {idx + 1}
                  </span>
                  <div className="flex w-full justify-around items-center mb-6">
                    <div className="flex flex-col items-center">
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">
                        Vitórias
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateWins(idx, -1)}
                          className={`w-10 h-10 bg-white rounded-xl shadow-sm font-black text-xl ${theme.textSec}`}
                        >
                          -
                        </button>
                        <span
                          className={`text-4xl font-black tracking-tighter italic w-12 text-center ${theme.textMain}`}
                        >
                          {wins}
                        </span>
                        <button
                          onClick={() => updateWins(idx, 1)}
                          className={`w-10 h-10 bg-white rounded-xl shadow-sm font-black text-xl ${theme.textSec}`}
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
                          onClick={() => updateMatches(idx, -1)}
                          className="w-10 h-10 bg-white rounded-xl shadow-sm font-black text-xl text-slate-600"
                        >
                          -
                        </button>
                        <span className="text-4xl font-black text-slate-700 tracking-tighter italic w-12 text-center">
                          {matches}
                        </span>
                        <button
                          onClick={() => updateMatches(idx, 1)}
                          className="w-10 h-10 bg-white rounded-xl shadow-sm font-black text-xl text-slate-600"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white px-4 py-1.5 rounded-full shadow-sm border border-slate-100 flex items-center gap-2 mb-4">
                    <TrendingUp size={12} className="text-emerald-500" />
                    <span className="text-[10px] font-black uppercase text-slate-600">
                      {aproveitamento}% Aprov.
                    </span>
                  </div>
                  <div className="w-full pt-4 border-t border-slate-200/50">
                    <div className="flex flex-wrap justify-center gap-1.5">
                      {(team || []).map((p) => (
                        <span
                          key={p.id}
                          className="text-[8px] font-black px-2 py-1 rounded-md bg-white border border-slate-100 text-slate-500 uppercase tracking-tighter shadow-sm"
                        >
                          {(p.name || "").split(" ")[0]}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                setConfirmedPlayers(activePlayers.map((p) => p.id));
                setPresenceConfirmMode(true);
              }}
              className="w-full bg-slate-800 text-white py-5 rounded-3xl font-black uppercase italic shadow-xl flex items-center justify-center gap-3 text-lg"
            >
              <CheckCircle2 /> Finalizar e Salvar
            </button>
            <button
              onClick={cancelMatch}
              className="text-[10px] font-black text-slate-400 uppercase flex items-center justify-center gap-2 py-2"
            >
              <RotateCcw size={12} /> Cancelar Pelada Atual
            </button>
          </div>
        </section>
      )}
      {presenceConfirmMode && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 overflow-y-auto max-h-[85vh]">
            <h2
              className={`text-xl font-black italic uppercase mb-2 tracking-tighter ${theme.textMain}`}
            >
              Confirmar Presença
            </h2>
            <p className="text-xs text-slate-400 font-bold uppercase mb-6">
              Quem veio para o jogo hoje?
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
              <UserCheck /> Gravar no Histórico
            </button>
            <button
              onClick={() => setPresenceConfirmMode(false)}
              className="w-full text-slate-400 font-bold py-4 tracking-widest mt-2"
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
// SEPARADOR: FINANCEIRO
// =========================================================================
const FinanceTab = ({ currentPelada, peladaPlayers }) => {
  const { db, appId, showConfirm, theme } = useContext(AppContext);
  const [showExpenses, setShowExpenses] = useState(false);
  const [isEditingFees, setIsEditingFees] = useState(false);
  const [newExpense, setNewExpense] = useState({ description: "", value: "" });
  const [paymentModal, setPaymentModal] = useState(null);

  const financePlayersList = useMemo(
    () =>
      peladaPlayers.filter((p) => (p.debt || 0) > 0 || p.hasPlayedThisMonth),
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
    showConfirm("Tem a certeza?", async () => {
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
    showConfirm("Reiniciar o mês financeiro?", async () => {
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
    });
  };

  const handlePaymentConfirm = async () => {
    const amount = parseFloat(paymentModal.amount) || 0;
    const pUpdate = peladaPlayers.find((p) => p.id === paymentModal.player.id);
    if (!pUpdate) return;

    let newCash = parseFloat(currentPelada.currentCash || 0);
    let newDebt = parseFloat(pUpdate.debt || 0);

    if (paymentModal.mode === "pay") {
      newCash += amount;
      newDebt = Math.max(0, newDebt - amount);
    } else if (paymentModal.mode === "refund") {
      newCash -= amount;
      newDebt += amount;
    } else if (paymentModal.mode === "edit") {
      newDebt = amount;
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
        pUpdate.id.toString()
      ),
      {
        ...pUpdate,
        debt: newDebt,
        paid: newDebt === 0,
        hasPlayedThisMonth: true,
      }
    );
    setPaymentModal(null);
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
                : "bg-slate-100 text-slate-400"
            }`}
          >
            <Settings size={18} />
          </button>
        </div>

        {isEditingFees && (
          <div className={`p-6 border-b animate-in fade-in ${theme.bgLight}`}>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className="text-[8px] font-black uppercase">
                  Mensal
                </label>
                <input
                  type="number"
                  id="editMonthly"
                  className="w-full p-3 rounded-xl bg-white"
                  defaultValue={currentPelada?.monthlyFee}
                />
              </div>
              <div>
                <label className="text-[8px] font-black uppercase">
                  Avulso
                </label>
                <input
                  type="number"
                  id="editSession"
                  className="w-full p-3 rounded-xl bg-white"
                  defaultValue={currentPelada?.sessionFee}
                />
              </div>
              <div>
                <label className="text-[8px] font-black uppercase">Caixa</label>
                <input
                  type="number"
                  id="editCash"
                  className="w-full p-3 rounded-xl bg-white"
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
                className={`flex-1 text-white py-3 rounded-xl font-black uppercase text-[10px] ${theme.bgSec}`}
              >
                Salvar
              </button>
              <button
                onClick={startNewMonth}
                className="flex-1 bg-orange-500 text-white py-3 rounded-xl font-black uppercase text-[10px]"
              >
                Virar Mês
              </button>
            </div>
          </div>
        )}

        <div className="divide-y divide-slate-100">
          {!showExpenses ? (
            financePlayersList.length === 0 ? (
              <div className="p-16 text-center text-slate-300 font-black italic uppercase">
                Sem movimentações.
              </div>
            ) : (
              [...financePlayersList]
                .sort((a, b) => (b.debt || 0) - (a.debt || 0))
                .map((player) => (
                  <div
                    key={player.id}
                    className="p-4 px-6 flex items-center justify-between hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`p-3 rounded-2xl ${
                          (player.debt || 0) === 0
                            ? "bg-emerald-100 text-emerald-600"
                            : "bg-red-50 text-red-400"
                        }`}
                      >
                        {(player.debt || 0) === 0 ? (
                          <CheckCircle2 size={24} />
                        ) : (
                          <XCircle size={24} />
                        )}
                      </div>
                      <div>
                        <h3 className="font-black text-slate-800 italic text-sm">
                          {player.name}
                        </h3>
                        <p className="text-[9px] font-black uppercase mt-1 opacity-50">
                          {player.type} • DEVE: R${" "}
                          {(player.debt || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        setPaymentModal({
                          isOpen: true,
                          player,
                          amount: (player.debt || 0) > 0 ? player.debt : "",
                          mode: "pay",
                        })
                      }
                      className={`px-5 py-2 rounded-2xl text-[10px] font-black ${
                        (player.debt || 0) === 0
                          ? "bg-slate-100 text-slate-500"
                          : `${theme.bgMain} text-white`
                      }`}
                    >
                      GERIR
                    </button>
                  </div>
                ))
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
                  placeholder="R$"
                  className="w-24 p-3 bg-slate-50 rounded-xl"
                  value={newExpense.value}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, value: e.target.value })
                  }
                />
                <button
                  onClick={addExpense}
                  className="bg-red-500 text-white p-3 rounded-xl"
                >
                  <Plus />
                </button>
              </div>
              {currentPelada.expenses?.map((exp) => (
                <div
                  key={exp.id}
                  className="flex justify-between items-center p-4 bg-white rounded-2xl border border-slate-100 mb-2"
                >
                  <p className="font-black text-slate-700 italic text-sm uppercase">
                    {exp.description}
                  </p>
                  <div className="flex items-center gap-4">
                    <span className="font-black text-red-600">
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
          )}
        </div>
      </section>

      {paymentModal && paymentModal.isOpen && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8">
            <h2
              className={`text-xl font-black italic uppercase mb-1 ${theme.textMain}`}
            >
              Gestão Financeira
            </h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase mb-6">
              {paymentModal.player?.name}
            </p>
            <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl mb-6">
              {["pay", "refund", "edit"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setPaymentModal({ ...paymentModal, mode })}
                  className={`flex-1 py-2.5 rounded-xl font-black uppercase text-[9px] ${
                    paymentModal.mode === mode
                      ? `bg-white shadow-sm ${theme.textSec}`
                      : `text-slate-400`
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
              className={`w-full p-4 rounded-2xl bg-white border-2 border-slate-100 outline-none font-black text-slate-700 text-lg mb-6 text-center`}
              value={paymentModal.amount}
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
              className="w-full text-slate-400 font-bold py-2 uppercase text-[10px]"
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
        </section>
        <div className="space-y-3 px-2">
          {processedRanking.length === 0 ? (
            <div className="py-20 text-center text-slate-300 font-black uppercase italic">
              Sem dados.
            </div>
          ) : (
            processedRanking.map((atleta, idx) => (
              <div
                key={atleta.id}
                className={`bg-white p-4 rounded-3xl border border-slate-200 flex items-center justify-between shadow-sm ${
                  idx === 0 ? "border-yellow-400" : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-lg ${
                      idx === 0
                        ? "bg-yellow-400 text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-800 text-sm uppercase italic">
                      {atleta.name}
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {atleta.matches} Partidas
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    <TrendingUp size={14} className="text-emerald-500" />
                    <span className="text-xl font-black text-emerald-600 italic">
                      {atleta.wins}
                    </span>
                  </div>
                  <p
                    className={`text-[9px] font-bold uppercase mt-1 px-2 py-0.5 rounded-md ${theme.bgLight} ${theme.textSec}`}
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

  return (
    <div className="space-y-6 mt-4 animate-in slide-in-from-bottom-4 duration-500">
      <div className="px-4 flex justify-between items-center">
        <h2 className="text-xl font-black italic uppercase tracking-tighter text-slate-800">
          Histórico
        </h2>
        <History className="text-slate-200" />
      </div>
      {!currentPelada?.history || currentPelada.history.length === 0 ? (
        <div className="py-24 text-center text-slate-300 font-black uppercase italic">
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
              <span className="text-[8px] font-black uppercase bg-white/20 px-3 py-1 rounded-full">
                {(item.confirmedIds || []).length} Craques
              </span>
            </div>
            <div className="p-6 flex justify-around bg-slate-50 border-slate-100">
              {(item.teams || []).map((t, idx) => {
                const matches = t.matches || 1;
                const aprov = Math.round((t.wins / matches) * 100);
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
      showAlert("Código copiado!");
    }
  };

  const handleDeletePelada = () => {
    if (!isOwner) return showAlert("Apenas o dono pode apagar.");
    showConfirm("Apagar permanentemente?", async () => {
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
    });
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
    showAlert(`Modo alterado para ${newSport.toUpperCase()}!`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-28 font-sans">
      <header
        className={`text-white p-6 shadow-xl sticky top-0 z-20 ${theme.bgMain} transition-all`}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => setView("pelada-list")}
            className="p-2 bg-white/10 rounded-xl"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="text-center flex flex-col items-center">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black italic uppercase">
                {currentPelada?.name}
              </h1>
              <button
                onClick={() => setIsSportSettingsOpen(true)}
                className="p-1.5 bg-white/10 rounded-lg"
              >
                <Settings size={16} />
              </button>
            </div>
            <span
              className={`px-3 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest italic ${theme.badge}`}
            >
              {currentSport.toUpperCase()}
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

      {isSportSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className={`font-black italic uppercase ${theme.textMain}`}>
                Definições
              </h3>
              <button
                onClick={() => setIsSportSettingsOpen(false)}
                className="text-slate-300"
              >
                <X size={20} />
              </button>
            </div>
            <div
              className={`border-2 border-dashed rounded-[2rem] p-6 text-center mb-6 ${theme.bgLight} ${theme.borderLight}`}
            >
              <h4
                className={`text-[10px] font-black uppercase mb-2 ${theme.textLight}`}
              >
                Código de Convite
              </h4>
              <div className="bg-white p-4 rounded-xl flex items-center justify-between shadow-sm">
                <span
                  className={`font-black text-2xl tracking-widest ${theme.textMain}`}
                >
                  {currentPelada?.inviteCode}
                </span>
                <button
                  onClick={copyInviteCode}
                  className={`p-3 rounded-lg ${theme.bgLight} ${theme.textSec}`}
                >
                  <Copy size={18} />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl mb-6 border border-slate-100">
              <div className="flex items-center gap-3">
                {showRatings ? (
                  <Eye className={theme.textLight} size={18} />
                ) : (
                  <EyeOff className="text-slate-400" size={18} />
                )}
                <span className="text-sm font-bold text-slate-700">
                  Ver Notas
                </span>
              </div>
              <button
                onClick={() => setShowRatings(!showRatings)}
                className={`w-12 h-6 rounded-full relative transition-all ${
                  showRatings ? theme.bgSec : "bg-slate-300"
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
              <div className="mb-6">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-2 px-2">
                  Alterar Modalidade
                </p>
                <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl">
                  <button
                    onClick={() => handleChangeSport("futebol")}
                    className={`flex-1 py-2.5 rounded-xl font-black uppercase text-[10px] ${
                      currentSport === "futebol"
                        ? "bg-white shadow-sm text-emerald-600"
                        : "text-slate-400"
                    }`}
                  >
                    Futebol
                  </button>
                  <button
                    onClick={() => handleChangeSport("volei")}
                    className={`flex-1 py-2.5 rounded-xl font-black uppercase text-[10px] ${
                      currentSport === "volei"
                        ? "bg-white shadow-sm text-indigo-600"
                        : "text-slate-400"
                    }`}
                  >
                    Vôlei
                  </button>
                </div>
              </div>
            )}
            <button
              onClick={() => setIsSportSettingsOpen(false)}
              className={`w-full text-white py-4 rounded-xl font-black uppercase text-xs shadow-lg ${theme.bgMain}`}
            >
              Fechar
            </button>
            {isOwner && (
              <button
                onClick={handleDeletePelada}
                className="w-full bg-red-50 text-red-500 py-3 rounded-xl mt-3 text-[10px] font-black uppercase"
              >
                Apagar Grupo
              </button>
            )}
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
        ].map((tab) => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-3 rounded-full transition-all ${
                activeTab === tab.id
                  ? `${theme.bgMain} text-white shadow-lg scale-110`
                  : `text-slate-400 hover:text-slate-600`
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
// APP PRINCIPAL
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

  const theme = useMemo(() => {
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
    try {
      if (authMode === "login")
        await signInWithEmailAndPassword(auth, email, password);
      else await createUserWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setAuthError("Erro de acesso. Verifique os dados.");
    }
  };

  const handleRecuperarSenha = async () => {
    if (!email) return setAuthError("Digite o e-mail.");
    try {
      await sendPasswordResetEmail(auth, email);
      showAlert(`Link enviado para: ${email}`);
    } catch (err) {
      setAuthError("Erro ao enviar.");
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
      activeMatch: null,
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
        showAlert(`Entraste em ${target.name}!`);
      } else showAlert("Já fazes parte.");
      setInviteCodeInput("");
    } else showAlert("Código Inválido.");
  };

  if (loadingAuth)
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-white">
        <Loader2 size={64} className="animate-spin text-yellow-400 mb-6" />
        <h1 className="text-2xl font-black italic uppercase">Carregando...</h1>
      </div>
    );

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl p-8 border-t-4 border-indigo-600">
          <Trophy size={48} className="text-yellow-400 mx-auto mb-4" />
          <h1 className="text-2xl font-black italic uppercase text-center text-slate-800 mb-1">
            Pelada Manager
          </h1>
          <p className="text-[10px] text-center text-slate-400 font-bold uppercase mb-8">
            Acesso Seguro
          </p>
          {authError && (
            <div className="bg-red-50 text-red-500 p-3 rounded-xl text-[10px] font-bold mb-6 text-center">
              {authError}
            </div>
          )}
          <form onSubmit={handleAuth} className="space-y-4">
            <input
              type="email"
              required
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-medium"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail"
            />
            <input
              type="password"
              required
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-medium"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
            />
            <button
              type="submit"
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase italic shadow-lg flex items-center justify-center gap-2 mt-4"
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
              <button
                type="button"
                onClick={handleRecuperarSenha}
                className="w-full text-[10px] font-black text-slate-400 uppercase mt-2"
              >
                Recuperar senha
              </button>
            )}
          </form>
          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <button
              onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setAuthError("");
              }}
              className="text-xs font-bold text-slate-500"
            >
              {authMode === "login"
                ? "Não tens conta? Regista-te"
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
    isVolley: (currentPelada?.sport || "futebol") === "volei",
  };

  return (
    <AppContext.Provider value={contextValue}>
      {alertModal.isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm">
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
              className={`w-full text-white py-4 rounded-2xl font-black uppercase text-xs ${theme.bgSec}`}
            >
              OK
            </button>
          </div>
        </div>
      )}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm">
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
                className="flex-1 bg-slate-100 text-slate-500 py-4 rounded-2xl font-black uppercase text-xs"
              >
                Não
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
                className={`flex-1 text-white py-4 rounded-2xl font-black uppercase text-xs ${theme.bgSec}`}
              >
                Sim
              </button>
            </div>
          </div>
        </div>
      )}
      {isNewPeladaModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 animate-in slide-in-from-bottom-8 duration-300">
            <h2
              className={`text-xl font-black italic uppercase mb-6 ${theme.textMain}`}
            >
              Novo Grupo
            </h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Nome do Grupo"
                className={`w-full px-5 py-3 rounded-2xl bg-slate-50 outline-none font-medium text-slate-700 transition-all ${theme.ring}`}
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
                    Mensal
                  </label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 outline-none font-medium text-slate-700"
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
                    Avulso
                  </label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 outline-none font-medium text-slate-700"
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
                className={`w-full text-white py-4 rounded-2xl font-black uppercase italic shadow-md mt-4 ${theme.bgMain}`}
              >
                Criar Grupo
              </button>
              <button
                onClick={() => setIsNewPeladaModalOpen(false)}
                className="w-full text-slate-400 font-bold py-2 uppercase text-[10px]"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {view === "pelada-list" && (
        <div className="min-h-screen bg-slate-50 pb-20 font-sans text-slate-800">
          <header
            className={`p-6 text-white shadow-xl flex items-center justify-between sticky top-0 z-10 transition-all ${theme.bgMain}`}
          >
            <div className="w-10"></div>
            <h1 className="text-xl font-black italic uppercase tracking-tight">
              Pelada Manager
            </h1>
            <button
              onClick={handleLogout}
              className="bg-white/10 p-2 rounded-xl"
              title="Sair"
            >
              <LogIn className="rotate-180" size={20} />
            </button>
          </header>
          <main className="max-w-2xl mx-auto p-4 mt-4">
            <div
              className={`p-6 rounded-[2rem] border-2 border-dashed mb-8 text-center flex flex-col items-center transition-all ${theme.bgLight} ${theme.borderLight}`}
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
                  placeholder="Código"
                  className="flex-1 p-3 rounded-xl uppercase text-center font-black"
                  maxLength={6}
                  value={inviteCodeInput}
                  onChange={(e) => setInviteCodeInput(e.target.value)}
                />
                <button
                  onClick={joinPeladaWithCode}
                  className={`text-white px-6 rounded-xl font-black uppercase text-xs ${theme.bgSec}`}
                >
                  Entrar
                </button>
              </div>
            </div>
            <div className="flex justify-between items-center px-2 mb-6 border-t border-slate-200 pt-8">
              <h2 className="text-xl font-black italic text-slate-800 uppercase">
                Teus Grupos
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
                const isVolei = (p.sport || "futebol") === "volei";
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSelectedPeladaId(p.id);
                      setView("manage");
                    }}
                    className={`bg-white p-6 rounded-[2.5rem] shadow-sm border flex items-center justify-between cursor-pointer transition-all hover:scale-[1.02] ${theme.borderLight}`}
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
