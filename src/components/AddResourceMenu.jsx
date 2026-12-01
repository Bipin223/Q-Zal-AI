import {
  FileText,
  Type,
  Video,
  Headphones,
  Mic,
  Cloud,
  Plus,
} from "lucide-react";
import QuickMenu from "./QuickMenu";
const imports = [
  ["file", "Document", FileText],
  ["text", "Text", Type],
  ["youtube", "YouTube", Video],
  ["audio", "Audio", Headphones],
  ["record", "Record", Mic],
  ["drive", "Drive", Cloud],
];
export const IMPORT_KINDS = imports.map(([kind]) => kind);
// Both library and source manager use the same importer, not parallel upload flows.
export default function AddResourceMenu({ onChoose, disabled = false }) {
  return (
    <QuickMenu label="Add" Icon={Plus} className="resource-add-menu">
      <nav aria-label="Import sources">
        {imports.map(([kind, label, Icon]) => (
          <button
            key={kind}
            type="button"
            data-menu-close
            disabled={disabled}
            data-hover-activate="false"
            onClick={() => onChoose(kind)}
          >
            <Icon />
            {label}
          </button>
        ))}
      </nav>
    </QuickMenu>
  );
}
