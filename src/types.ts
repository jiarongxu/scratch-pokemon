export type PokemonId = 'charmander' | 'pikachu' | 'eevee';

export type Direction = 'right' | 'left' | 'up' | 'down';

export type BlockType =
  | 'right'
  | 'left'
  | 'up'
  | 'down'
  | 'jump'
  | 'skill'
  | 'repeat';

export interface CodeBlock {
  id: string;
  type: BlockType;
  count: number; // steps (1-9) or repeat count (2-5)
  dir?: Direction; // explicit direction for 'jump'
  children?: CodeBlock[]; // only for 'repeat'
}

export interface GridPos {
  x: number;
  y: number;
}

export type TileType =
  | 'empty'
  | 'obstacle' // impassable rock / coil / bush
  | 'hazard' // jumpable gap / electric trap / stream
  | 'ice' // melted by Charmander's Ember
  | 'battery' // charged by Pikachu's Thunderbolt (opens gates)
  | 'gate' // laser gate opened when battery is charged
  | 'crystal' // bloomed by Eevee's Swift into a walkable bridge
  | 'goal';

export interface LevelTile {
  x: number;
  y: number;
  type: TileType;
}

export interface LevelConfig {
  id: number;
  pokemon: PokemonId;
  pokemonName: string;
  elementName: string;
  title: string;
  subtitle: string;
  missionText: string;
  hintText: string;
  skillName: string;
  skillEmoji: string;
  skillDesc: string;
  cols: number;
  rows: number;
  start: GridPos;
  startFacing: Direction;
  goal: GridPos;
  stars: GridPos[];
  tiles: LevelTile[];
  availableBlocks: BlockType[];
  parBlocks: number; // ideal block count for 3 stars
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    bgGradient: string;
    tileBg: string;
    tileBorder: string;
    pathTileBg: string;
  };
}

export interface RuntimeState {
  pos: GridPos;
  facing: Direction;
  collectedStars: string[]; // "x,y"
  resolvedTiles: string[]; // "x,y" (melted ice, charged battery, bloomed crystal)
  gatesOpen: boolean;
  actionAnim: 'idle' | 'walk' | 'jump' | 'skill' | 'bonk' | 'win';
  skillTarget: GridPos | null;
  status: 'idle' | 'running' | 'won' | 'failed';
  message: string;
  activeBlockId: string | null;
}
