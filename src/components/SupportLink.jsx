import { Coffee, ArrowUpRight } from "lucide-react";
export default function SupportLink({ className = "" }) {
  return (
    <a
      className={`support-link ${className}`}
      href="https://ko-fi.com/bipinrijal"
      target="_blank"
      rel="noopener noreferrer"
      data-hover-activate="false"
    >
      <Coffee aria-hidden="true" />
      <span>Support on Ko-fi</span>
      <ArrowUpRight aria-hidden="true" />
    </a>
  );
}
