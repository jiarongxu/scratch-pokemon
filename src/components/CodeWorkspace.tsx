import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Flag,
  GripHorizontal,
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
  onCycleJumpDir: (id: string, parentId?: string) => void;
  onMoveBlock: (
    blockId: string,
    fromParentId: string | null,
    toParentId: string | null,
    toIndex: number
  ) => void;
  onClearAll: () => void;
}

interface DragState {
  block: CodeBlock;
  fromParentId: string | null;
  startX: number;
  startY: number;
  x: number;
  y: number;
  active: boolean;
}

interface DropTarget {
  parentId: string | null;
  index: number;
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
  onCycleJumpDir,
  onMoveBlock,
  onClearAll,
}) => {
  const t = UI_TEXT[lang];
  const lvText = LEVEL_I18N[lang][level.id];

  const [dragState, setDragState] = useState<DragState | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const dropRef = useRef<DropTarget | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const justDraggedRef = useRef(false);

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

  const computeDropTarget = (clientX: number, clientY: number, dragged: DragState): DropTarget | null => {
    const stripEl = stripRef.current;
    if (!stripEl) return null;

    // 1. If not dragging a repeat block, check if pointer is over any repeat container's drop zone
    if (dragged.block.type !== 'repeat') {
      const repeatZones = stripEl.querySelectorAll<HTMLElement>('[data-repeat-zone]');
      for (const zone of Array.from(repeatZones)) {
        const rect = zone.getBoundingClientRect();
        if (
          clientX >= rect.left - 8 &&
          clientX <= rect.right + 8 &&
          clientY >= rect.top - 10 &&
          clientY <= rect.bottom + 10
        ) {
          const parentId = zone.dataset.repeatZone || null;
          if (!parentId) continue;
          const items = Array.from(
            zone.querySelectorAll<HTMLElement>(':scope > [data-block-item]')
          ).filter((el) => el.dataset.blockItem !== dragged.block.id);

          let idx = items.length;
          for (let i = 0; i < items.length; i++) {
            const r = items[i].getBoundingClientRect();
            if (clientX < r.left + r.width / 2) {
              idx = i;
              break;
            }
          }
          return { parentId, index: idx };
        }
      }
    }

    // 2. Otherwise compute index in the main top-level script row
    const mainRow = stripEl.querySelector<HTMLElement>('[data-main-row]');
    if (!mainRow) return { parentId: null, index: 0 };

    const topItems = Array.from(
      mainRow.querySelectorAll<HTMLElement>(':scope > [data-block-item]')
    ).filter((el) => el.dataset.blockItem !== dragged.block.id);

    let idx = topItems.length;
    for (let i = 0; i < topItems.length; i++) {
      const r = topItems[i].getBoundingClientRect();
      if (clientX < r.left + r.width / 2) {
        idx = i;
        break;
      }
    }
    return { parentId: null, index: idx };
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;

      const dist = Math.hypot(e.clientX - current.startX, e.clientY - current.startY);
      const isNowActive = current.active || dist > 8;

      if (isNowActive) {
        e.preventDefault();
      }

      const updated: DragState = {
        ...current,
        x: e.clientX,
        y: e.clientY,
        active: isNowActive,
      };
      dragRef.current = updated;
      setDragState(updated);

      if (isNowActive) {
        const target = computeDropTarget(e.clientX, e.clientY, updated);
        dropRef.current = target;
        setDropTarget(target);
      }
    };

    const handlePointerEnd = () => {
      const current = dragRef.current;
      const target = dropRef.current;
      if (!current) return;

      if (current.active && target) {
        justDraggedRef.current = true;
        setTimeout(() => {
          justDraggedRef.current = false;
        }, 120);
        onMoveBlock(current.block.id, current.fromParentId, target.parentId, target.index);
      }

      dragRef.current = null;
      dropRef.current = null;
      setDragState(null);
      setDropTarget(null);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [onMoveBlock]);

  const startDrag = (
    e: React.PointerEvent,
    block: CodeBlock,
    fromParentId: string | null
  ) => {
    if (isRunning) return;
    // Do not start dragging when tapping buttons inside the block
    const targetEl = e.target as HTMLElement;
    if (targetEl.closest('button')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.stopPropagation();
    const initial: DragState = {
      block,
      fromParentId,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      active: false,
    };
    dragRef.current = initial;
    setDragState(initial);
  };

  const renderDropBar = (parentId: string | null, index: number) => {
    if (
      dragState?.active &&
      dropTarget &&
      dropTarget.parentId === parentId &&
      dropTarget.index === index
    ) {
      return <div key={`drop-${parentId ?? 'root'}-${index}`} className="drop-indicator" />;
    }
    return null;
  };

  const renderProgramBlock = (block: CodeBlock, parentId?: string) => {
    const meta = getBlockMeta(block.type);
    const isActive = activeBlockId === block.id;
    const isBeingDragged = dragState?.active && dragState.block.id === block.id;
    const isCountable = ['right', 'left', 'up', 'down'].includes(block.type);
    const isJump = block.type === 'jump';
    const jumpDir = block.dir ?? 'right';
    const jumpArrowIcon =
      jumpDir === 'right'
        ? '→'
        : jumpDir === 'left'
        ? '←'
        : jumpDir === 'up'
        ? '↑'
        : '↓';

    if (block.type === 'repeat') {
      const isSelected = selectedRepeatId === block.id;
      const children = block.children ?? [];
      const visibleChildren = children.filter(
        (c) => !(dragState?.active && dragState.block.id === c.id)
      );

      return (
        <div
          key={block.id}
          data-block-item={block.id}
          className={`repeat-container ${isSelected ? 'is-selected' : ''} ${
            isActive ? 'is-running' : ''
          } ${isBeingDragged ? 'is-dragging-source' : ''} ${
            dragState?.active && dropTarget?.parentId === block.id ? 'is-drop-hover' : ''
          }`}
          onPointerDown={(e) => startDrag(e, block, null)}
          onClick={(e) => {
            e.stopPropagation();
            if (justDraggedRef.current) return;
            if (!isRunning) {
              onSelectRepeat(isSelected ? null : block.id);
            }
          }}
        >
          <div className="repeat-header">
            <div className="repeat-title">
              <GripHorizontal size={15} className="drag-grip" />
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

          <div className="repeat-children" data-repeat-zone={block.id}>
            {children.length === 0 ? (
              <>
                {renderDropBar(block.id, 0)}
                <div className="repeat-placeholder">{t.repeatPlaceholder}</div>
              </>
            ) : (
              <>
                {children.map((child) => {
                  const visIdx = visibleChildren.findIndex((c) => c.id === child.id);
                  return (
                    <React.Fragment key={child.id}>
                      {visIdx >= 0 && renderDropBar(block.id, visIdx)}
                      {renderProgramBlock(child, block.id)}
                    </React.Fragment>
                  );
                })}
                {renderDropBar(block.id, visibleChildren.length)}
              </>
            )}
          </div>
        </div>
      );
    }

    return (
      <div
        key={block.id}
        data-block-item={block.id}
        className={`program-block ${meta.color} ${isActive ? 'is-running' : ''} ${
          isBeingDragged ? 'is-dragging-source' : ''
        }`}
        onPointerDown={(e) => startDrag(e, block, parentId ?? null)}
      >
        {!isRunning && (
          <button
            type="button"
            className="block-delete-btn"
            onClick={(e) => {
              e.stopPropagation();
              onRemoveBlock(block.id, parentId);
            }}
            aria-label={`Delete ${meta.label}`}
          >
            <X size={13} strokeWidth={3} />
          </button>
        )}

        <div className="block-icon">{meta.icon}</div>
        <div className="block-label">
          {isJump ? t.jumpDirLabel[jumpDir] : meta.label}
        </div>

        {isJump && (
          <button
            type="button"
            className="jump-dir-btn"
            disabled={isRunning}
            onClick={(e) => {
              e.stopPropagation();
              onCycleJumpDir(block.id, parentId);
            }}
            title={t.tapToTurn}
          >
            <span>{lang === 'zh' ? '2格' : '2×'} {jumpArrowIcon}</span>
          </button>
        )}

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
              aria-label="Decrease"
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
              aria-label="Increase"
            >
              +
            </button>
          </div>
        )}
      </div>
    );
  };

  const visibleTopBlocks = blocks.filter(
    (b) => !(dragState?.active && dragState.block.id === b.id)
  );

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
        ref={stripRef}
        className={`script-strip ${selectedRepeatId === null ? 'strip-active' : ''} ${
          dragState?.active ? 'is-drag-active' : ''
        }`}
        onClick={() => {
          if (justDraggedRef.current) return;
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
          <div className="script-blocks-row" data-main-row="true">
            {blocks.map((block) => {
              const visIdx = visibleTopBlocks.findIndex((b) => b.id === block.id);
              return (
                <React.Fragment key={block.id}>
                  {visIdx >= 0 && renderDropBar(null, visIdx)}
                  {renderProgramBlock(block)}
                </React.Fragment>
              );
            })}
            {renderDropBar(null, visibleTopBlocks.length)}
          </div>
        )}
      </div>

      {/* Floating Drag Ghost for iPad Touch & Mouse */}
      {dragState?.active && (
        <div
          className={`drag-ghost ${getBlockMeta(dragState.block.type).color}`}
          style={{
            left: dragState.x,
            top: dragState.y,
          }}
        >
          <div className="block-icon">{getBlockMeta(dragState.block.type).icon}</div>
          <div className="block-label">
            {getBlockMeta(dragState.block.type).label}
            {dragState.block.type === 'repeat'
              ? ` ×${dragState.block.count}`
              : ['right', 'left', 'up', 'down', 'jump'].includes(dragState.block.type)
              ? ` (${dragState.block.count})`
              : ''}
          </div>
        </div>
      )}
    </div>
  );
};
