import type { CSSProperties, ReactNode } from "react";

export function Tag({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <span className="wf-tag wf-tag--sm wf-tag--outline" style={style}>{children}</span>;
}
