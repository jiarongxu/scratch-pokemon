import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Flag,
  Repeat,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { BlockType, CodeBlock, LevelConfig } from '../types';
import { Lang, LEVEL_I18N, UI_TEXT } from '../i18n';

interface CodeWorkspaceProps {
  level: LevelConfig;
  lang: Lang;
  blocks: CodeBlock[];
  activeBlockId: string | null;
  selectedRepeatId: string | null;
  isRunning: boolean;
  onSelectRepeat: (id: string | null) => void;
  onAddBlock: (type: BlockType) => void;
  onRemoveBlock: (id: string, parentId?: string) => void;
  onChangeCount: (id: string, delta: number, parentId?: string) => void;
  onClearAll: () => void;
}

export const CodeWorkspace: React.FC<CodeWorkspaceProps> = ({
  level,
  lang,
  blocks,
  activeBlockId,
  selectedRepeatId,
  isRunning,
  onSelectRepeat,
  onAddBlock,
  onRemoveBlock,
  onChangeCount,
  onClearAll,
}) => {
  const t = UI_TEXT[lang];
  const lvText = LEVEL_I18N[lang][level.id];

  const getBlockMeta = (type: BlockType) => {
    switch (type) {
      case 'right':
        return { label: t.blocks.right, color: 'block-motion', icon: <ArrowRight size={24} strokeWidth={3} /> };
      case 'left':
        return { label: t.blocks.left, color: 'block-motion', icon: <ArrowLeft size={24} strokeWidth={3} /> };
      case 'up':
        return { label: t.blocks.up, color: 'block-motion', icon: <ArrowUp size={24} strokeWidth={3} /> };
      case 'down':
        return { label: t.blocks.down, color: 'block-motion', icon: <ArrowDown size={24} strokeWidth={3} /> };
      case 'jump':
        return { label: t.blocks.jump, color: 'block-jump', icon: <span className="emoji-icon">🦘</span> };
      case 'skill':
        return {
          label: lvText.skillName,
          color: `block-skill-${level.pokemon}`,
          icon: <span className="emoji-icon">{level.skillEmoji}</span>,
        };
      case 'repeat':
        return { label: t.blocks.repeat, color: 'block-control', icon: <Repeat size={22} strokeWidth={2.8} /> };
    }
  };

  const renderProgramBlock = (block: CodeBlock, parentId?: string) => {
    const meta = getBlockMeta(block.type);
    const isActive = activeBlockId === block.id;
    const isCountable = ['right', 'left', 'up', 'down', 'jump'].includes(block.type);

    if (block.type === 'repeat') {
      const isSelected = selectedRepeatId === block.id;
      return (
        <div
          key={block.id}
          className={`repeat-container ${isSelected ? 'is-selected' : ''} ${
            isActive ? 'is-running' : ''
          }`}
          onClick={(e) => {
            e.stopPropagation();
            if (!isRunning) {
              onSelectRepeat(isSelected ? null : block.id);
            }
          }}
        >
          <div className="repeat-header">
            <div className="repeat-title">
              <Repeat size={16} strokeWidth={3} />
              <span>{t.repeatLabel}</span>
              <button
                type="button"
                className="count-pill"
                disabled={isRunning}
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeCount(block.id, 1);
                }}
              >
                ×{block.count}
              </button>
            </div>
            {!isRunning && (
              <button
                type="button"
                className="block-delete-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveBlock(block.id);
                }}
                aria-label="Delete loop"
              >
                <X size={14} strokeWidth={3} />
              </button>
            )}
          </div>

          <div className="repeat-children">
            {block.children && block.children.length > 0 ? (
              block.children.map((child) => renderProgramBlock(child, block.id))
            ) : (
              <div className="repeat-placeholder">{t.repeatPlaceholder}</div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div
        key={block.id}
        className={`program-block ${meta.color} ${isActive ? 'is-running' : ''}`}
      >
        {!isRunning && (
          <button
            type="button"
            className="block-delete-btn"
            onClick={(e) => {
              e.stopPropagation();
              onRemoveBlock(block.id, parentId);
            }}
            aria-label={`删除${meta.label}`}
          >
            <X size={13} strokeWidth={3} />
          </button>
        )}

        <div className="block-icon">{meta.icon}</div>
        <div className="block-label">{meta.label}</div>

        {isCountable && (
          <div className="block-stepper">
            <button
              type="button"
              className="stepper-btn"
              disabled={isRunning || block.count <= 1}
              onClick={(e) => {
                e.stopPropagation();
                onChangeCount(block.id, -1, parentId);
              }}
              aria-label="减少步数"
            >
              −
            </button>
            <span className="stepper-val">{block.count}</span>
            <button
              type="button"
              className="stepper-btn"
              disabled={isRunning || block.count >= 9}
              onClick={(e) => {
                e.stopPropagation();
                onChangeCount(block.id, 1, parentId);
              }}
              aria-label="增加步数"
            >
              +
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="coding-dock">
      {/* Top Row: Block Palette */}
      <div className="palette-bar">
        <div className="palette-label">
          <Sparkles size={16} />
          <span>{selectedRepeatId ? t.paletteInLoop : t.paletteIdle}</span>
        </div>

        <div className="palette-blocks">
          {level.availableBlocks.map((type) => {
            // Prevent nested repeats inside a repeat block to keep it kid-friendly
            const disabled = isRunning || (type === 'repeat' && selectedRepeatId !== null);
            const meta = getBlockMeta(type);
            return (
              <button
                key={type}
                type="button"
                className={`palette-btn ${meta.color}`}
                disabled={disabled}
                onClick={() => onAddBlock(type)}
              >
                <span className="palette-icon">{meta.icon}</span>
                <span className="palette-text">{meta.label}</span>
              </button>
            );
          })}
        </div>

        <div className="palette-actions">
          {selectedRepeatId && !isRunning && (
            <button
              type="button"
              className="exit-repeat-btn"
              onClick={() => onSelectRepeat(null)}
            >
              {t.exitLoop}
            </button>
          )}
          <button
            type="button"
            className="clear-btn"
            disabled={isRunning || blocks.length === 0}
            onClick={onClearAll}
            title={t.clearTooltip}
          >
            <Trash2 size={18} />
            <span>{t.clear}</span>
          </button>
        </div>
      </div>

      {/* Bottom Row: Horizontal ScratchJr Program Strip */}
      <div
        className={`script-strip ${selectedRepeatId === null ? 'strip-active' : ''}`}
        onClick={() => {
          if (selectedRepeatId && !isRunning) onSelectRepeat(null);
        }}
      >
        {/* Start Hat Block */}
        <div className="start-hat-block">
          <Flag size={24} fill="#FFFFFF" strokeWidth={2.5} />
          <span>{t.start}</span>
        </div>

        {blocks.length === 0 ? (
          <div className="empty-script-hint">{t.emptyScript}</div>
        ) : (
          <div className="script-blocks-row">
            {blocks.map((block) => renderProgramBlock(block))}
          </div>
        )}
      </div>
    </div>
  );
};
