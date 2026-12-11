import React from 'react';
import { GridPos, PokemonId } from '../types';

interface SkillEffectProps {
  pokemon: PokemonId;
  from: GridPos;
  to: GridPos;
  cols: number;
  rows: number;
  skillLabel: string;
}

export const SkillEffect: React.FC<SkillEffectProps> = ({
  pokemon,
  from,
  to,
  cols,
  rows,
  skillLabel,
}) => {
  // Direction vector from caster to target (cells are 1:1 squares)
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distCells = Math.hypot(dx, dy);
  const hasBeam = distCells > 0.05;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  // Start the beam slightly in front of the Pokémon (0.32 tile forward) so it shoots outward
  const ux = hasBeam ? dx / distCells : 1;
  const uy = hasBeam ? dy / distCells : 0;
  const startOffset = Math.min(0.32, distCells * 0.35);
  const beamStartX = ((from.x + 0.5 + ux * startOffset) / cols) * 100;
  const beamStartY = ((from.y + 0.5 + uy * startOffset) / rows) * 100;
  const beamLenCells = Math.max(0.4, distCells - startOffset);

  const toX = ((to.x + 0.5) / cols) * 100;
  const toY = ((to.y + 0.5) / rows) * 100;

  return (
    <div className={`skill-fx-root fx-${pokemon}`} aria-hidden="true">
      {/* Stage-wide brief elemental flash */}
      <div className="skill-screen-flash" />

      {/* Anime-style Skill Name Callout */}
      <div className="skill-callout-banner">
        <span>{skillLabel}</span>
      </div>

      {/* Beam / Projectile shooting outward from in front of the Pokémon */}
      {hasBeam && (
        <div
          className="skill-beam-anchor"
          style={{
            left: `${beamStartX}%`,
            top: `${beamStartY}%`,
            width: `${(beamLenCells / cols) * 100}%`,
            transform: `translateY(-50%) rotate(${angleDeg}deg)`,
          }}
        >
          {pokemon === 'charmander' && <FireBeamSVG />}
          {pokemon === 'pikachu' && <ThunderBeamSVG />}
          {pokemon === 'eevee' && <SwiftBeamSVG />}
        </div>
      )}

      {/* Target Impact Explosion */}
      <div
        className="skill-impact-anchor"
        style={{
          left: `${toX}%`,
          top: `${toY}%`,
        }}
      >
        {pokemon === 'charmander' && <FireImpact />}
        {pokemon === 'pikachu' && <ThunderImpact />}
        {pokemon === 'eevee' && <SwiftImpact />}
      </div>
    </div>
  );
};

const FireBeamSVG: React.FC = () => (
  <svg viewBox="0 0 120 44" preserveAspectRatio="none" className="beam-svg fire-beam-svg">
    <defs>
      <linearGradient id="fireBeamGrad" x1="0%" y1="50%" x2="100%" y2="50%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="40%" stopColor="#F97316" />
        <stop offset="100%" stopColor="#EF4444" />
      </linearGradient>
    </defs>
    <path
      d="M0 22 Q28 4 62 12 Q92 4 120 22 Q92 40 62 32 Q28 40 0 22 Z"
      fill="url(#fireBeamGrad)"
      opacity="0.95"
    />
    <path
      d="M4 22 Q34 12 68 17 Q96 13 116 22 Q96 31 68 27 Q34 32 4 22 Z"
      fill="#FEF9C3"
    />
  </svg>
);

const ThunderBeamSVG: React.FC = () => (
  <svg viewBox="0 0 120 48" preserveAspectRatio="none" className="beam-svg thunder-beam-svg">
    <polyline
      points="0,24 22,10 38,34 62,8 82,36 102,16 120,24"
      fill="none"
      stroke="#38BDF8"
      strokeWidth="12"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.6"
    />
    <polyline
      points="0,24 22,10 38,34 62,8 82,36 102,16 120,24"
      fill="none"
      stroke="#FACC15"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polyline
      points="0,24 22,10 38,34 62,8 82,36 102,16 120,24"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SwiftBeamSVG: React.FC = () => (
  <div className="swift-stream">
    {[0, 1, 2, 3, 4].map((i) => (
      <span
        key={i}
        className="swift-flying-star"
        style={{
          animationDelay: `${i * 0.06}s`,
          top: `${(i % 2 === 0 ? -10 : 10) * (i % 3 === 0 ? 1 : 0.6)}px`,
        }}
      >
        ★
      </span>
    ))}
  </div>
);

const FireImpact: React.FC = () => (
  <div className="impact-wrap">
    <div className="impact-ring fire-ring-1" />
    <div className="impact-ring fire-ring-2" />
    <div className="fire-core-ball" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
      <span
        key={deg}
        className="ember-spark"
        style={
          {
            '--angle': `${deg}deg`,
            '--delay': `${idx * 0.03}s`,
          } as React.CSSProperties
        }
      />
    ))}
  </div>
);

const ThunderImpact: React.FC = () => (
  <div className="impact-wrap">
    {/* Sky lightning pillar */}
    <svg viewBox="0 0 60 120" className="sky-lightning-bolt">
      <polyline
        points="34,0 18,42 36,48 16,92 38,96 28,120"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
      <polyline
        points="34,0 18,42 36,48 16,92 38,96 28,120"
        fill="none"
        stroke="#FACC15"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="34,0 18,42 36,48 16,92 38,96 28,120"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <div className="impact-ring thunder-ring-1" />
    <div className="impact-ring thunder-ring-2" />
    {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
      <span
        key={deg}
        className="electric-arc"
        style={
          {
            '--angle': `${deg}deg`,
            '--delay': `${idx * 0.04}s`,
          } as React.CSSProperties
        }
      >
        ⚡
      </span>
    ))}
  </div>
);

const SwiftImpact: React.FC = () => (
  <div className="impact-wrap">
    <div className="impact-ring swift-ring-1" />
    <div className="impact-ring swift-ring-2" />
    <div className="swift-core-glow" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
      <span
        key={deg}
        className="swift-burst-star"
        style={
          {
            '--angle': `${deg}deg`,
            '--delay': `${idx * 0.03}s`,
          } as React.CSSProperties
        }
      >
        {idx % 2 === 0 ? '★' : '✦'}
      </span>
    ))}
  </div>
);
