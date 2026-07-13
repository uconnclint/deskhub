import type { ReactNode } from "react";
import { X } from "lucide-react";

type ExpandedPanelProps = {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function ExpandedPanel({ title, open, onClose, children }: ExpandedPanelProps) {
  if (!open) return null;

  return (
    <div className="expanded-panel" role="dialog" aria-modal="true" aria-labelledby="expanded-title">
      <div className="expanded-panel__surface">
        <header className="expanded-panel__header">
          <h2 id="expanded-title">{title}</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close">
            <X size={28} />
          </button>
        </header>
        <div className="expanded-panel__content">{children}</div>
      </div>
    </div>
  );
}
