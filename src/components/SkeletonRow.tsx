import { memo } from 'react';

interface Props { cols?: number }

const widths = [70, 55, 45, 30, 25, 20];

export const SkeletonRow = memo<Props>(({ cols = 5 }) => (
  <tr className="skeleton-row">
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i}><span className="skeleton" style={{ width: `${widths[i] ?? 30}%` }} /></td>
    ))}
  </tr>
));
