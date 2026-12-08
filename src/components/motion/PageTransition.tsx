import { ViewTransition, type ReactNode } from "react";

/** Route transition: the outgoing page dims and lifts away, the new page rises in.
 *  Lives in each page (layouts persist, so enter/exit would never fire there). */
export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
