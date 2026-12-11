import React from 'react';
import { LevelConfig, RuntimeState, TileType } from '../types';
import { Lang, LEVEL_I18N, UI_TEXT } from '../i18n';
import { PokemonSprite } from './PokemonSprite';
import { SkillEffect } from './SkillEffect';

interface StageProps {
  level: LevelConfig;
  runtime: RuntimeState;
  showGridCoords: boolean;
  lang: Lang;
}

export const Stage: React.FC<StageProps> = ({ level, runtime, showGridCoords, lang }) => {
  const t = UI_TEXT[lang];
  const lvText = LEVEL_I18N[lang][level.id];
  const tileMap = new Map<string, TileType>();
  level.tiles.forEach((t) => tileMap.set(`${t.x},${t.y}`, t.type));

  const starSet = new Set(level.stars.map((s) => `${s.x},${s.y}`));
  const collectedSet = new Set(runtime.collectedStars);
  const resolvedSet = new Set(runtime.resolvedTiles);

  const cells: { x: number; y: number; type: TileType }[] = [];
  for (let y = 0; y < level.rows; y++) {
    for (let x = 0; x < level.cols; x++) {
      cells.push({ x, y, type: tileMap.get(`${x},${y}`) ?? 'empty' });
    }
  }

  return (
    <div
      className={`stage-container ${runtime.actionAnim === 'skill' ? `stage-skill-shake skill-${level.pokemon}` : ''}`}
      style={{ background: level.theme.bgGradient }}
    >
      {/* Elemental Background Scenery */}
      <ElementalBackdrop pokemon={level.pokemon} />

      {/* Live Status Toast on Stage */}
      {runtime.message && (
        <div className={`stage-toast status-${runtime.status}`}>
          {runtime.message}
        </div>
      )}

      {/* Grid Board (centered square-cell container) */}
      <div className="stage-board-slot">
        <div
          className="stage-grid"
          style={
            {
              '--cols': level.cols,
              '--rows': level.rows,
              gridTemplateColumns: `repeat(${level.cols}, 1fr)`,
              gridTemplateRows: `repeat(${level.rows}, 1fr)`,
            } as React.CSSProperties
          }
        >
        {cells.map((cell) => {
          const key = `${cell.x},${cell.y}`;
          const isResolved = resolvedSet.has(key);
          const hasStar = starSet.has(key) && !collectedSet.has(key);
          const isGoal = cell.type === 'goal';

          return (
            <div
              key={key}
              className={`stage-cell tile-${cell.type} ${isResolved ? 'is-resolved' : ''} ${
                cell.type === 'gate' && runtime.gatesOpen ? 'gate-open' : ''
              }`}
              style={{
                background:
                  cell.type === 'empty' || isGoal
                    ? level.theme.tileBg
                    : undefined,
                borderColor: level.theme.tileBorder,
              }}
            >
              {showGridCoords && (
                <span className="cell-coord">
                  {cell.x + 1},{cell.y + 1}
                </span>
              )}

              {/* Obstacles themed per Pokemon */}
              {cell.type === 'obstacle' && (
                <ObstacleIcon pokemon={level.pokemon} />
              )}

              {/* Jumpable Hazard (Electric Trench) */}
              {cell.type === 'hazard' && (
                <div className="tile-hazard-visual" title={t.jumpLabel}>
                  <span className="hazard-bolt">⚡</span>
                  <span className="hazard-label">{t.jumpLabel}</span>
                </div>
              )}

              {/* Ice block (Charmander) */}
              {cell.type === 'ice' && (
                isResolved ? (
                  <div className="tile-melted">💧</div>
                ) : (
                  <div className="tile-ice-visual">
                    <span>🧊</span>
                  </div>
                )
              )}

              {/* Battery (Pikachu) */}
              {cell.type === 'battery' && (
                <div className={`tile-battery-visual ${isResolved ? 'charged' : ''}`}>
                  <span>{isResolved ? '🔋' : '🪫'}</span>
                  <span className="mini-tag">{isResolved ? t.batteryCharged : t.batteryNeed}</span>
                </div>
              )}

              {/* Laser Gate (Pikachu) */}
              {cell.type === 'gate' && (
                runtime.gatesOpen ? (
                  <div className="tile-gate-open">✨</div>
                ) : (
                  <div className="tile-gate-locked">
                    <div className="laser-bar" />
                    <div className="laser-bar" />
                    <span className="mini-tag">{t.gateLabel}</span>
                  </div>
                )
              )}

              {/* Magic Crystal (Eevee) */}
              {cell.type === 'crystal' && (
                isResolved ? (
                  <div className="tile-crystal-bridge">
                    <span>🌸</span>
                  </div>
                ) : (
                  <div className="tile-crystal-locked">
                    <span>💎</span>
                  </div>
                )
              )}

              {/* Collectible Star */}
              {hasStar && (
                <div className="tile-star">
                  <span>⭐</span>
                </div>
              )}

              {/* Goal Pokeball */}
              {isGoal && (
                <div className="goal-pokeball">
                  <PokeballSVG pokemon={level.pokemon} />
                </div>
              )}
            </div>
          );
        })}

        {/* Anime-style Signature Move Effect Overlay */}
        {runtime.skillTarget && (
          <SkillEffect
            pokemon={level.pokemon}
            from={runtime.pos}
            to={runtime.skillTarget}
            cols={level.cols}
            rows={level.rows}
            skillLabel={`${level.skillEmoji} ${lvText.skillName}!`}
          />
        )}

        {/* Animated Pokémon Layer */}
        <div
          className="pokemon-actor"
          style={{
            width: `${100 / level.cols}%`,
            height: `${100 / level.rows}%`,
            transform: `translate(${runtime.pos.x * 100}%, ${runtime.pos.y * 100}%)`,
          }}
        >
          <PokemonSprite
            pokemon={level.pokemon}
            facing={runtime.facing}
            anim={runtime.actionAnim}
            size={78}
          />
        </div>
        </div>
      </div>
    </div>
  );
};

const ObstacleIcon: React.FC<{ pokemon: LevelConfig['pokemon'] }> = ({ pokemon }) => {
  if (pokemon === 'charmander') {
    return (
      <div className="obstacle-volcano">
        <span>🌋</span>
      </div>
    );
  }
  if (pokemon === 'pikachu') {
    return (
      <div className="obstacle-coil">
        <span>🔌</span>
      </div>
    );
  }
  return (
    <div className="obstacle-bush">
      <span>🌿</span>
    </div>
  );
};

const PokeballSVG: React.FC<{ pokemon: LevelConfig['pokemon'] }> = ({ pokemon }) => {
  const glowColor =
    pokemon === 'charmander'
      ? '#FB923C'
      : pokemon === 'pikachu'
      ? '#FACC15'
      : '#34D399';
  return (
    <svg
      viewBox="0 0 64 64"
      className="pokeball-svg"
      style={{ filter: `drop-shadow(0 0 10px ${glowColor})` }}
    >
      <circle cx="32" cy="32" r="27" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
      <path d="M5 32 A27 27 0 0 1 59 32 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="4" />
      <line x1="5" y1="32" x2="59" y2="32" stroke="#1E293B" strokeWidth="5" />
      <circle cx="32" cy="32" r="9" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
      <circle cx="32" cy="32" r="4" fill={glowColor} />
    </svg>
  );
};

const ElementalBackdrop: React.FC<{ pokemon: LevelConfig['pokemon'] }> = ({ pokemon }) => {
  if (pokemon === 'charmander') {
    return (
      <svg className="stage-backdrop" viewBox="0 0 800 400" preserveAspectRatio="none">
        <defs>
          <radialGradient id="lavaGlow" cx="50%" cy="100%" r="70%">
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#7C2D12" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="400" fill="url(#lavaGlow)" />
        <polygon points="0,400 130,150 280,400" fill="#431407" opacity="0.55" />
        <polygon points="520,400 660,110 800,400" fill="#431407" opacity="0.6" />
        <circle cx="140" cy="90" r="4" fill="#FDE047" opacity="0.7" />
        <circle cx="380" cy="60" r="3" fill="#FB923C" opacity="0.8" />
        <circle cx="640" cy="70" r="5" fill="#FDE047" opacity="0.6" />
      </svg>
    );
  }
  if (pokemon === 'pikachu') {
    return (
      <svg className="stage-backdrop" viewBox="0 0 800 400" preserveAspectRatio="none">
        <defs>
          <radialGradient id="voltGlow" cx="50%" cy="20%" r="65%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="400" fill="url(#voltGlow)" />
        <path
          d="M80 40 L60 110 L90 110 L65 180"
          stroke="#FACC15"
          strokeWidth="3"
          fill="none"
          opacity="0.35"
        />
        <path
          d="M710 30 L690 95 L720 95 L695 160"
          stroke="#38BDF8"
          strokeWidth="3"
          fill="none"
          opacity="0.4"
        />
      </svg>
    );
  }
  return (
    <svg className="stage-backdrop" viewBox="0 0 800 400" preserveAspectRatio="none">
      <ellipse cx="160" cy="390" rx="260" ry="120" fill="#047857" opacity="0.45" />
      <ellipse cx="640" cy="390" rx="280" ry="130" fill="#059669" opacity="0.4" />
      <circle cx="120" cy="70" r="34" fill="#FEF9C3" opacity="0.22" />
      <circle cx="680" cy="80" r="24" fill="#FBCFE8" opacity="0.22" />
      <circle cx="420" cy="50" r="18" fill="#A7F3D0" opacity="0.25" />
    </svg>
  );
};
