import React from 'react';
import { Direction, PokemonId, RuntimeState } from '../types';

interface PokemonSpriteProps {
  pokemon: PokemonId;
  facing: Direction;
  anim: RuntimeState['actionAnim'];
  size?: number;
}

export const PokemonSprite: React.FC<PokemonSpriteProps> = ({
  pokemon,
  facing,
  anim,
  size = 78,
}) => {
  // All three 3D templates face left with tail on the right, so flip when facing right
  const imgFlipX = facing === 'right' ? -1 : 1;

  if (pokemon === 'charmander') {
    return (
      <div
        className={`pokemon-sprite is-image-sprite anim-${anim}`}
        style={{
          width: size,
          height: size,
          transform: `scaleX(${imgFlipX})`,
        }}
      >
        <div className="sprite-ground-shadow" aria-hidden="true" />
        {anim === 'walk' && (
          <div className="walk-dust walk-dust-right" aria-hidden="true">
            <span className="dust-dot dust-1" />
            <span className="dust-dot dust-2" />
          </div>
        )}
        <img
          src="./sprites/charmander.png"
          alt="小火龙"
          className="sprite-img"
          draggable={false}
        />
      </div>
    );
  }

  if (pokemon === 'pikachu') {
    return (
      <div
        className={`pokemon-sprite is-image-sprite is-ear-rig is-pikachu-rig anim-${anim}`}
        style={{
          width: size,
          height: size,
          transform: `scaleX(${imgFlipX})`,
        }}
      >
        <div className="sprite-ground-shadow" aria-hidden="true" />
        {anim === 'walk' && (
          <div className="walk-dust walk-dust-right" aria-hidden="true">
            <span className="dust-dot dust-1" />
            <span className="dust-dot dust-2" />
          </div>
        )}
        <div className="ear-rig-container">
          <img
            src="./sprites/pikachu-ear-left.png"
            alt=""
            className="rig-layer pikachu-ear-left"
            draggable={false}
          />
          <img
            src="./sprites/pikachu-ear-right.png"
            alt=""
            className="rig-layer pikachu-ear-right"
            draggable={false}
          />
          <img
            src="./sprites/pikachu-body.png"
            alt="皮卡丘"
            className="rig-layer rig-body"
            draggable={false}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`pokemon-sprite is-image-sprite is-ear-rig is-eevee-rig anim-${anim}`}
      style={{
        width: size,
        height: size,
        transform: `scaleX(${imgFlipX})`,
      }}
    >
      <div className="sprite-ground-shadow" aria-hidden="true" />
      {anim === 'walk' && (
        <div className="walk-dust walk-dust-right" aria-hidden="true">
          <span className="dust-dot dust-1" />
          <span className="dust-dot dust-2" />
        </div>
      )}
      <div className="ear-rig-container">
        <img
          src="./sprites/eevee-ear-left.png"
          alt=""
          className="rig-layer eevee-ear-left"
          draggable={false}
        />
        <img
          src="./sprites/eevee-ear-right.png"
          alt=""
          className="rig-layer eevee-ear-right"
          draggable={false}
        />
        <img
          src="./sprites/eevee-body.png"
          alt="伊布"
          className="rig-layer rig-body"
          draggable={false}
        />
      </div>
    </div>
  );
};
