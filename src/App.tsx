import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Globe,
  Grid3X3,
  Lightbulb,
  Play,
  RotateCcw,
  Square,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LEVELS } from './data/levels';
import { Lang, LEVEL_I18N, UI_TEXT } from './i18n';
import { BlockType, CodeBlock, Direction, GridPos, LevelConfig, RuntimeState } from './types';
import { Stage } from './components/Stage';
import { CodeWorkspace } from './components/CodeWorkspace';
import { PokemonSprite } from './components/PokemonSprite';
import { sound } from './utils/sound';

const makeInitialRuntime = (level: LevelConfig): RuntimeState => ({
  pos: { ...level.start },
  facing: level.startFacing,
  collectedStars: [],
  resolvedTiles: [],
  gatesOpen: false,
  actionAnim: 'idle',
  skillTarget: null,
  status: 'idle',
  message: '',
  activeBlockId: null,
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let blockUid = 1;
const nextId = () => `blk-${blockUid++}`;

interface AtomicStep {
  blockId: string;
  type: Exclude<BlockType, 'repeat'>;
  dir?: Direction;
}

function flattenBlocks(blocks: CodeBlock[]): AtomicStep[] {
  const steps: AtomicStep[] = [];
  for (const blk of blocks) {
    if (blk.type === 'repeat') {
      const children = blk.children ?? [];
      for (let r = 0; r < blk.count; r++) {
        for (const child of children) {
          if (child.type === 'repeat') continue;
          const times = child.type === 'skill' ? 1 : child.count;
          for (let i = 0; i < times; i++) {
            steps.push({ blockId: child.id, type: child.type, dir: child.dir });
          }
        }
      }
    } else {
      const times = blk.type === 'skill' ? 1 : blk.count;
      for (let i = 0; i < times; i++) {
        steps.push({ blockId: blk.id, type: blk.type, dir: blk.dir });
      }
    }
  }
  return steps;
}

function countAllBlocks(blocks: CodeBlock[]): number {
  return blocks.reduce(
    (sum, b) => sum + 1 + (b.children ? b.children.length : 0),
    0
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('pokescratch_lang');
      return saved === 'en' ? 'en' : 'zh';
    } catch {
      return 'zh';
    }
  });
  const [levelIdx, setLevelIdx] = useState(0);
  const level = LEVELS[levelIdx];
  const t = UI_TEXT[lang];
  const lvText = LEVEL_I18N[lang][level.id];

  const toggleLang = () => {
    sound.playSnap();
    setLang((prev) => {
      const next: Lang = prev === 'zh' ? 'en' : 'zh';
      try {
        localStorage.setItem('pokescratch_lang', next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Store separate programs per level so switching levels preserves work
  const [programs, setPrograms] = useState<Record<number, CodeBlock[]>>({
    1: [],
    2: [],
    3: [],
  });
  const [completedStars, setCompletedStars] = useState<Record<number, number>>(() => {
    try {
      const saved = localStorage.getItem('pokescratch_stars');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [runtime, setRuntime] = useState<RuntimeState>(() => makeInitialRuntime(LEVELS[0]));
  const [selectedRepeatId, setSelectedRepeatId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showGridCoords, setShowGridCoords] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [victoryStars, setVictoryStars] = useState<number | null>(null);

  const runTokenRef = useRef(0);
  const blocks = programs[level.id] ?? [];

  const updateCurrentBlocks = useCallback(
    (updater: (prev: CodeBlock[]) => CodeBlock[]) => {
      setPrograms((prev) => ({
        ...prev,
        [level.id]: updater(prev[level.id] ?? []),
      }));
    },
    [level.id]
  );

  const resetStage = useCallback(
    (targetLevel: LevelConfig = level) => {
      runTokenRef.current += 1;
      setRuntime(makeInitialRuntime(targetLevel));
      setVictoryStars(null);
    },
    [level]
  );

  const handleSelectLevel = (idx: number) => {
    sound.playSnap();
    runTokenRef.current += 1;
    setLevelIdx(idx);
    setSelectedRepeatId(null);
    setShowHint(false);
    setVictoryStars(null);
    setRuntime(makeInitialRuntime(LEVELS[idx]));
  };

  useEffect(() => {
    sound.enabled = soundOn;
  }, [soundOn]);

  const handleAddBlock = (type: BlockType) => {
    if (runtime.status === 'running') return;
    sound.playSnap();

    const newBlock: CodeBlock =
      type === 'repeat'
        ? { id: nextId(), type: 'repeat', count: 2, children: [] }
        : type === 'jump'
        ? { id: nextId(), type: 'jump', count: 1, dir: 'right' }
        : { id: nextId(), type, count: 1 };

    if (selectedRepeatId && type !== 'repeat') {
      updateCurrentBlocks((prev) =>
        prev.map((b) =>
          b.id === selectedRepeatId
            ? { ...b, children: [...(b.children ?? []), newBlock] }
            : b
        )
      );
    } else {
      updateCurrentBlocks((prev) => [...prev, newBlock]);
      if (type === 'repeat') {
        setSelectedRepeatId(newBlock.id);
      }
    }
  };

  const handleRemoveBlock = (id: string, parentId?: string) => {
    if (runtime.status === 'running') return;
    sound.playDelete();
    if (selectedRepeatId === id) {
      setSelectedRepeatId(null);
    }
    if (parentId) {
      updateCurrentBlocks((prev) =>
        prev.map((b) =>
          b.id === parentId
            ? { ...b, children: (b.children ?? []).filter((c) => c.id !== id) }
            : b
        )
      );
    } else {
      updateCurrentBlocks((prev) => prev.filter((b) => b.id !== id));
    }
  };

  const handleChangeCount = (id: string, delta: number, parentId?: string) => {
    if (runtime.status === 'running') return;
    sound.playSnap();
    const adjust = (b: CodeBlock): CodeBlock => {
      if (b.id !== id) return b;
      if (b.type === 'repeat') {
        // Cycle 2 -> 3 -> 4 -> 5 -> 2 on tap
        const next = b.count >= 5 ? 2 : b.count + delta;
        return { ...b, count: next };
      }
      const next = Math.max(1, Math.min(9, b.count + delta));
      return { ...b, count: next };
    };

    if (parentId) {
      updateCurrentBlocks((prev) =>
        prev.map((b) =>
          b.id === parentId
            ? { ...b, children: (b.children ?? []).map(adjust) }
            : b
        )
      );
    } else {
      updateCurrentBlocks((prev) => prev.map(adjust));
    }
  };

  const handleCycleJumpDir = (id: string, parentId?: string) => {
    if (runtime.status === 'running') return;
    sound.playSnap();
    const order: Direction[] = ['right', 'up', 'left', 'down'];
    const cycle = (b: CodeBlock): CodeBlock => {
      if (b.id !== id) return b;
      const cur = b.dir ?? 'right';
      const next = order[(order.indexOf(cur) + 1) % order.length];
      return { ...b, dir: next };
    };

    if (parentId) {
      updateCurrentBlocks((prev) =>
        prev.map((b) =>
          b.id === parentId ? { ...b, children: (b.children ?? []).map(cycle) } : b
        )
      );
    } else {
      updateCurrentBlocks((prev) => prev.map(cycle));
    }
  };

  const handleClearAll = () => {
    if (runtime.status === 'running') return;
    sound.playDelete();
    setSelectedRepeatId(null);
    updateCurrentBlocks(() => []);
    resetStage();
  };

  const handleMoveBlock = (
    blockId: string,
    fromParentId: string | null,
    toParentId: string | null,
    toIndex: number
  ) => {
    if (runtime.status === 'running') return;
    updateCurrentBlocks((prev) => {
      let moved: CodeBlock | null = null;

      // 1. Remove from source list
      const withoutMoved = prev
        .map((b) => {
          if (fromParentId && b.id === fromParentId) {
            const kids = b.children ?? [];
            const found = kids.find((c) => c.id === blockId) ?? null;
            if (found) moved = found;
            return { ...b, children: kids.filter((c) => c.id !== blockId) };
          }
          return b;
        })
        .filter((b) => {
          if (!fromParentId && b.id === blockId) {
            moved = b;
            return false;
          }
          return true;
        });

      if (!moved) return prev;
      const item: CodeBlock = moved;

      // Prevent nesting a repeat block inside a repeat block
      if (item.type === 'repeat' && toParentId !== null) {
        return prev;
      }

      // 2. Insert into destination list at clamped index
      if (toParentId === null) {
        const next = [...withoutMoved];
        const idx = Math.max(0, Math.min(next.length, toIndex));
        next.splice(idx, 0, item);
        return next;
      }

      return withoutMoved.map((b) => {
        if (b.id !== toParentId) return b;
        const kids = [...(b.children ?? [])];
        const idx = Math.max(0, Math.min(kids.length, toIndex));
        kids.splice(idx, 0, item);
        return { ...b, children: kids };
      });
    });
    sound.playSnap();
  };

  const handleRun = async () => {
    if (runtime.status === 'running') {
      resetStage();
      return;
    }

    const steps = flattenBlocks(blocks);
    if (steps.length === 0) {
      sound.playBonk();
      setRuntime((prev) => ({
        ...prev,
        message: t.msgEmpty,
      }));
      return;
    }

    const token = ++runTokenRef.current;
    setSelectedRepeatId(null);
    setVictoryStars(null);

    const tileMap = new Map(level.tiles.map((t) => [`${t.x},${t.y}`, t.type]));
    const starSet = new Set(level.stars.map((s) => `${s.x},${s.y}`));

    let pos: GridPos = { ...level.start };
    let facing: Direction = level.startFacing;
    const collectedStars = new Set<string>();
    const resolvedTiles = new Set<string>();
    let gatesOpen = false;

    const isWalkable = (x: number, y: number): boolean => {
      if (x < 0 || x >= level.cols || y < 0 || y >= level.rows) return false;
      const key = `${x},${y}`;
      const tile = tileMap.get(key) ?? 'empty';
      if (tile === 'obstacle' || tile === 'hazard' || tile === 'battery') return false;
      if (tile === 'ice' && !resolvedTiles.has(key)) return false;
      if (tile === 'crystal' && !resolvedTiles.has(key)) return false;
      if (tile === 'gate' && !gatesOpen) return false;
      return true;
    };

    setRuntime({
      ...makeInitialRuntime(level),
      status: 'running',
      message: t.msgGo(lvText.pokemonName),
    });

    await sleep(220);

    for (const step of steps) {
      if (runTokenRef.current !== token) return;

      if (step.type === 'right' || step.type === 'left' || step.type === 'up' || step.type === 'down') {
        facing = step.type;
        const dx = step.type === 'right' ? 1 : step.type === 'left' ? -1 : 0;
        const dy = step.type === 'down' ? 1 : step.type === 'up' ? -1 : 0;
        const nx = pos.x + dx;
        const ny = pos.y + dy;

        if (!isWalkable(nx, ny)) {
          sound.playBonk();
          const blockedTile = tileMap.get(`${nx},${ny}`);
          let failMsg: string = t.msgBlocked;
          if (blockedTile === 'ice') failMsg = t.msgBlockedIce;
          if (blockedTile === 'hazard') failMsg = t.msgBlockedHazard;
          if (blockedTile === 'gate') failMsg = t.msgBlockedGate;
          if (blockedTile === 'crystal') failMsg = t.msgBlockedCrystal;

          setRuntime({
            pos: { ...pos },
            facing,
            collectedStars: Array.from(collectedStars),
            resolvedTiles: Array.from(resolvedTiles),
            gatesOpen,
            actionAnim: 'bonk',
            skillTarget: null,
            status: 'failed',
            message: failMsg,
            activeBlockId: step.blockId,
          });
          return;
        }

        pos = { x: nx, y: ny };
        sound.playStep();
        const key = `${pos.x},${pos.y}`;
        if (starSet.has(key) && !collectedStars.has(key)) {
          collectedStars.add(key);
          setTimeout(() => sound.playStar(), 120);
        }

        setRuntime({
          pos: { ...pos },
          facing,
          collectedStars: Array.from(collectedStars),
          resolvedTiles: Array.from(resolvedTiles),
          gatesOpen,
          actionAnim: 'walk',
          skillTarget: null,
          status: 'running',
          message: '',
          activeBlockId: step.blockId,
        });
        await sleep(720);
      } else if (step.type === 'jump') {
        const jumpDir = step.dir ?? facing;
        facing = jumpDir;
        const dx = jumpDir === 'right' ? 2 : jumpDir === 'left' ? -2 : 0;
        const dy = jumpDir === 'down' ? 2 : jumpDir === 'up' ? -2 : 0;
        const nx = pos.x + dx;
        const ny = pos.y + dy;

        if (!isWalkable(nx, ny)) {
          sound.playBonk();
          setRuntime({
            pos: { ...pos },
            facing,
            collectedStars: Array.from(collectedStars),
            resolvedTiles: Array.from(resolvedTiles),
            gatesOpen,
            actionAnim: 'bonk',
            skillTarget: null,
            status: 'failed',
            message: t.msgJumpFail,
            activeBlockId: step.blockId,
          });
          return;
        }

        pos = { x: nx, y: ny };
        sound.playJump();
        const key = `${pos.x},${pos.y}`;
        if (starSet.has(key) && !collectedStars.has(key)) {
          collectedStars.add(key);
          setTimeout(() => sound.playStar(), 160);
        }

        setRuntime({
          pos: { ...pos },
          facing,
          collectedStars: Array.from(collectedStars),
          resolvedTiles: Array.from(resolvedTiles),
          gatesOpen,
          actionAnim: 'jump',
          skillTarget: null,
          status: 'running',
          message: t.msgJumpOk,
          activeBlockId: step.blockId,
        });
        await sleep(760);
      } else if (step.type === 'skill') {
        // Check adjacent tiles (prioritizing current facing direction)
        const dirOrder: GridPos[] = [
          facing === 'right'
            ? { x: 1, y: 0 }
            : facing === 'left'
            ? { x: -1, y: 0 }
            : facing === 'up'
            ? { x: 0, y: -1 }
            : { x: 0, y: 1 },
          { x: 1, y: 0 },
          { x: 0, y: -1 },
          { x: 0, y: 1 },
          { x: -1, y: 0 },
        ];

        const wantedTile =
          level.pokemon === 'charmander'
            ? 'ice'
            : level.pokemon === 'pikachu'
            ? 'battery'
            : 'crystal';

        let target: GridPos | null = null;
        for (const d of dirOrder) {
          const tx = pos.x + d.x;
          const ty = pos.y + d.y;
          const key = `${tx},${ty}`;
          if (tileMap.get(key) === wantedTile && !resolvedTiles.has(key)) {
            target = { x: tx, y: ty };
            break;
          }
        }

        if (level.pokemon === 'charmander') sound.playFire();
        else if (level.pokemon === 'pikachu') sound.playElectric();
        else sound.playSwift();

        let skillMsg: string = t.msgSkillNoTarget(lvText.skillName);
        if (target) {
          resolvedTiles.add(`${target.x},${target.y}`);
          if (wantedTile === 'ice') skillMsg = t.msgIceMelted;
          if (wantedTile === 'battery') {
            gatesOpen = true;
            skillMsg = t.msgBatteryCharged;
          }
          if (wantedTile === 'crystal') skillMsg = t.msgCrystalBloomed;
        }

        const dirVec: GridPos =
          facing === 'right'
            ? { x: 1, y: 0 }
            : facing === 'left'
            ? { x: -1, y: 0 }
            : facing === 'up'
            ? { x: 0, y: -1 }
            : { x: 0, y: 1 };

        // Always shoot outward in facing direction even if no interactive target is adjacent
        const fallbackX = Math.max(0, Math.min(level.cols - 1, pos.x + dirVec.x * 2));
        const fallbackY = Math.max(0, Math.min(level.rows - 1, pos.y + dirVec.y * 2));
        const visualTarget: GridPos =
          target ??
          (fallbackX === pos.x && fallbackY === pos.y
            ? { x: pos.x + dirVec.x, y: pos.y + dirVec.y }
            : { x: fallbackX, y: fallbackY });

        setRuntime({
          pos: { ...pos },
          facing,
          collectedStars: Array.from(collectedStars),
          resolvedTiles: Array.from(resolvedTiles),
          gatesOpen,
          actionAnim: 'skill',
          skillTarget: visualTarget,
          status: 'running',
          message: skillMsg,
          activeBlockId: step.blockId,
        });
        await sleep(1050);
      }

      // Check victory immediately upon reaching goal
      if (pos.x === level.goal.x && pos.y === level.goal.y) {
        if (runTokenRef.current !== token) return;
        sound.playWin();

        let earned = 1;
        if (collectedStars.size >= level.stars.length) earned += 1;
        if (countAllBlocks(blocks) <= level.parBlocks + 1) earned += 1;

        setRuntime({
          pos: { ...pos },
          facing,
          collectedStars: Array.from(collectedStars),
          resolvedTiles: Array.from(resolvedTiles),
          gatesOpen,
          actionAnim: 'win',
          skillTarget: null,
          status: 'won',
          message: t.msgWin(lvText.pokemonName),
          activeBlockId: null,
        });

        setVictoryStars(earned);
        setCompletedStars((prev) => {
          const updated = {
            ...prev,
            [level.id]: Math.max(prev[level.id] ?? 0, earned),
          };
          try {
            localStorage.setItem('pokescratch_stars', JSON.stringify(updated));
          } catch {
            // ignore storage errors
          }
          return updated;
        });
        return;
      }
    }

    if (runTokenRef.current !== token) return;
    sound.playBonk();
    setRuntime({
      pos: { ...pos },
      facing,
      collectedStars: Array.from(collectedStars),
      resolvedTiles: Array.from(resolvedTiles),
      gatesOpen,
      actionAnim: 'idle',
      skillTarget: null,
      status: 'failed',
      message: t.msgIncomplete,
      activeBlockId: null,
    });
  };

  const isRunning = runtime.status === 'running';
  const totalStarsEarned = Object.values(completedStars).reduce((a, b) => a + b, 0);

  return (
    <div className="app-shell">
      {/* Top Header Bar */}
      <header className="top-bar">
        <div className="brand-group">
          <div className="brand-logo">⚡</div>
          <div className="brand-text">
            <h1>{t.appTitle}</h1>
            <span className="brand-sub">{t.appSub}</span>
          </div>
        </div>

        {/* 3 Level Tabs */}
        <nav className="level-tabs" aria-label="Level Select">
          {LEVELS.map((lv, idx) => {
            const active = idx === levelIdx;
            const stars = completedStars[lv.id] ?? 0;
            const tabText = LEVEL_I18N[lang][lv.id];
            return (
              <button
                key={lv.id}
                type="button"
                className={`level-tab ${active ? 'is-active' : ''}`}
                style={
                  active
                    ? { borderColor: lv.theme.primary, boxShadow: `0 0 0 2px ${lv.theme.primary}55` }
                    : undefined
                }
                onClick={() => handleSelectLevel(idx)}
              >
                <span className="level-tab-emoji">{lv.skillEmoji}</span>
                <div className="level-tab-info">
                  <span className="level-tab-num">L{lv.id} · {tabText.pokemonName}</span>
                  <span className="level-tab-stars">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        size={11}
                        fill={n <= stars ? '#FACC15' : 'none'}
                        color={n <= stars ? '#FACC15' : '#64748B'}
                      />
                    ))}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Utility & Run Controls */}
        <div className="control-group">
          <button
            type="button"
            className="icon-pill lang-toggle"
            onClick={toggleLang}
            title="Switch Language / 切换中英文"
          >
            <Globe size={18} />
            <span>{lang === 'zh' ? 'EN' : '中文'}</span>
          </button>

          <button
            type="button"
            className={`icon-pill ${showHint ? 'is-on' : ''}`}
            onClick={() => {
              sound.playSnap();
              setShowHint((v) => !v);
            }}
            title={t.hintTooltip}
          >
            <Lightbulb size={20} />
            <span className="pill-text">{t.hint}</span>
          </button>

          <button
            type="button"
            className={`icon-pill ${showGridCoords ? 'is-on' : ''}`}
            onClick={() => {
              sound.playSnap();
              setShowGridCoords((v) => !v);
            }}
            title={t.gridTooltip}
          >
            <Grid3X3 size={20} />
          </button>

          <button
            type="button"
            className="icon-pill"
            onClick={() => setSoundOn((v) => !v)}
            title={soundOn ? t.soundOnTooltip : t.soundOffTooltip}
          >
            {soundOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>

          <button
            type="button"
            className="icon-pill"
            onClick={() => {
              sound.playSnap();
              resetStage();
            }}
            title={t.resetTooltip}
          >
            <RotateCcw size={20} />
          </button>

          <button
            type="button"
            className={`run-btn ${isRunning ? 'is-stop' : ''}`}
            onClick={handleRun}
          >
            {isRunning ? (
              <>
                <Square size={20} fill="#FFFFFF" />
                <span>{t.stop}</span>
              </>
            ) : (
              <>
                <Play size={22} fill="#FFFFFF" />
                <span>{t.run}</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mission Strip */}
      <div className="mission-bar">
        <div className="mission-badge" style={{ background: level.theme.primary }}>
          {lvText.elementName} · {lvText.title}
        </div>
        <p className="mission-text">{lvText.missionText}</p>
        <div className="total-stars-pill" title={t.totalStarsTooltip}>
          <Trophy size={15} color="#FACC15" />
          <span>{totalStarsEarned} / 9</span>
        </div>
      </div>

      {/* Optional Hint Banner */}
      {showHint && (
        <div className="hint-drawer">
          <span>{t.profHintPrefix}{lvText.hintText}</span>
          <button type="button" onClick={() => setShowHint(false)}>
            {t.gotIt}
          </button>
        </div>
      )}

      {/* Main Elemental Stage */}
      <main className="stage-wrapper">
        <Stage level={level} runtime={runtime} showGridCoords={showGridCoords} lang={lang} />
      </main>

      {/* Bottom ScratchJr-style Coding Workspace */}
      <CodeWorkspace
        level={level}
        lang={lang}
        blocks={blocks}
        activeBlockId={runtime.activeBlockId}
        selectedRepeatId={selectedRepeatId}
        isRunning={isRunning}
        onSelectRepeat={setSelectedRepeatId}
        onAddBlock={handleAddBlock}
        onRemoveBlock={handleRemoveBlock}
        onChangeCount={handleChangeCount}
        onCycleJumpDir={handleCycleJumpDir}
        onMoveBlock={handleMoveBlock}
        onClearAll={handleClearAll}
      />

      {/* Victory Celebration Modal */}
      {victoryStars !== null && (
        <div className="modal-backdrop">
          <div className="victory-card">
            <div className="victory-pokemon">
              <PokemonSprite pokemon={level.pokemon} facing="right" anim="win" size={96} />
            </div>
            <h2>{t.victoryTitle(level.id)}</h2>
            <p className="victory-sub">
              {t.victorySub(lvText.pokemonName, lvText.title)}
            </p>

            <div className="victory-stars">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  size={44}
                  className={n <= victoryStars ? 'star-earned' : 'star-empty'}
                  fill={n <= victoryStars ? '#FACC15' : 'none'}
                  color={n <= victoryStars ? '#F59E0B' : '#CBD5E1'}
                />
              ))}
            </div>

            <p className="victory-tip">
              {victoryStars === 3 ? t.victory3Star : t.victoryMoreStar}
            </p>

            <div className="victory-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => resetStage()}
              >
                {t.replay}
              </button>
              {levelIdx < LEVELS.length - 1 ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => handleSelectLevel(levelIdx + 1)}
                >
                  {t.nextLevel(LEVEL_I18N[lang][LEVELS[levelIdx + 1].id].pokemonName)}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => handleSelectLevel(0)}
                >
                  {t.allClear}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
