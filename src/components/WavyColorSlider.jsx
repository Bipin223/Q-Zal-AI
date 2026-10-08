import { useId } from "react";
import { updateColor } from "../lib/appearance";
const wave =
  "M0 12 " +
  Array.from(
    { length: 24 },
    (_, i) => `Q${i * 10 + 5} ${i % 2 ? 17 : 7} ${i * 10 + 10} 12`,
  ).join(" ");
export default function WavyColorSlider({ channel, value, mode }) {
  const id = useId().replace(/:/g, ""),
    position = (value + 100) * 1.2;
  const text =
    value === 0 ? "0" : value > 0 ? `+${value}` : `−${Math.abs(value)}`;
  return (
    <div className="color-slider" style={{ "--slider-color": channel[mode] }}>
      <div className="color-slider-label">
        <label htmlFor={`color-${channel.id}`}>
          <i aria-hidden="true" />
          {channel.name}
        </label>
        <output htmlFor={`color-${channel.id}`}>{text}</output>
      </div>
      <div className="wavy-control">
        <svg aria-hidden="true" viewBox="0 0 240 24" preserveAspectRatio="none">
          <defs>
            <clipPath id={id}>
              <rect
                x={Math.min(120, position)}
                y="0"
                width={Math.abs(position - 120)}
                height="24"
              />
            </clipPath>
          </defs>
          <path className="wavy-inactive" d="M0 12 H240" />
          <path className="wavy-active" d={wave} clipPath={`url(#${id})`} />
          <path className="wavy-zero" d="M120 8 V16" />
        </svg>
        <input
          id={`color-${channel.id}`}
          type="range"
          min="-100"
          max="100"
          step="1"
          value={value}
          aria-valuetext={
            value === 0
              ? `Base ${channel.name.toLowerCase()} intensity`
              : `${value < 0 ? "Reduce" : "Increase"} ${channel.name.toLowerCase()} by ${Math.abs(value)}`
          }
          onChange={(event) => updateColor(channel.id, event.target.value)}
        />
      </div>
      <div className="wavy-scale" aria-hidden="true">
        <span>−100</span>
        <span>0</span>
        <span>+100</span>
      </div>
    </div>
  );
}
