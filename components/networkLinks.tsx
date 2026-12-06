import { BOARD_HEIGHT, BOARD_WIDTH, DASHED_LINKS, SOLID_LINKS } from "@/lib/networkLayout"

const points = (line: [number, number][]) => line.map(([x, y]) => `${x},${y}`).join(" ")

// Connector lines drawn underneath the node cards
export default function NetworkLinks() {
    return (
        <svg
            width={BOARD_WIDTH}
            height={BOARD_HEIGHT}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            fill="none"
            strokeWidth={1.5}>
            {SOLID_LINKS.map((line, i) => (
                <polyline key={`s${i}`} points={points(line)} stroke="#5a616b" />
            ))}
            {DASHED_LINKS.map((line, i) => (
                <polyline key={`d${i}`} points={points(line)} stroke="#9aa3ad" strokeDasharray="6 5" />
            ))}
        </svg>
    )
}
