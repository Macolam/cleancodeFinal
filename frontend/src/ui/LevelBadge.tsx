import { levelLabel } from '../domain/level';
import type { Level } from '../domain/model';

export function LevelBadge({ level }: { level: Level }) {
  return <span className={level === 'STABILIZED' ? 'badge stabilized' : 'badge'}>{levelLabel(level)}</span>;
}
