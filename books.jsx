import React from "react";
export const books = [
  [
    "Pride and Prejudice",
    "Jane Austen",
    "1813",
    "Romance",
    "#792334",
    "Pride|and|Prejudice",
    "Elizabeth Bennet meets a man whose manners test her first impressions.",
  ],
  [
    "Little Women",
    "Louisa May Alcott",
    "1868",
    "Family",
    "#315944",
    "Little|Women",
    "Four sisters dream up different futures under one roof in New England.",
  ],
  [
    "The Great Gatsby",
    "F. Scott Fitzgerald",
    "1925",
    "Romance",
    "#142b46",
    "The Great|Gatsby",
    "A stranger’s extravagant parties draw Nick into a summer of impossible longing.",
  ],
  [
    "Alice’s Adventures in Wonderland",
    "Lewis Carroll",
    "1865",
    "Adventure",
    "#547e9a",
    "Alice’s|Adventures in|Wonderland",
    "A hurried rabbit leads Alice into a world with its own peculiar logic.",
  ],
  [
    "The Metamorphosis",
    "Franz Kafka",
    "1915",
    "Surreal",
    "#dfa53e",
    "The|Metamorphosis",
    "A travelling salesman wakes to find his familiar room suddenly strange.",
  ],
  [
    "Moby-Dick",
    "Herman Melville",
    "1851",
    "Adventure",
    "#184c60",
    "Moby-Dick",
    "Ishmael takes to the sea in search of relief from a restless winter mood.",
  ],
];
const many = (n, f) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{f(i)}</g>);
function sprig(x, y, r) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M0 0Q-4 -30 0 -70" fill="none" stroke="currentColor" />
      {many(6, (j) => (
        <path
          transform={`translate(-2 ${-j * 9}) scale(${j % 2 ? -1 : 1} 1)`}
          d="M0 0Q-13 -2 -13 -18Q-1 -14 0 0"
          fill="currentColor"
        />
      ))}
      <path d="M0 -55Q-8 -65 0 -78Q7 -66 0 -55" fill="currentColor" />
    </g>
  );
}
export function Cover({ i, w }) {
  const binding = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const [t, a, , , bg, lines] = books[i],
    ink = i === 4 ? "#281d16" : "#fff1cf",
    gold = i === 4 ? ink : "#efd08c";
  return (
    <svg
      aria-hidden="true"
      width={w}
      className="cover"
      viewBox="0 0 200 300"
      fill={ink}
    >
      <rect width="200" height="300" fill={bg} />
      <path
        d="M12 12H188V288H12Z M16 16H184V284H16Z"
        fill="none"
        stroke={gold}
        strokeWidth=".85"
      />
      {i === 0 && (
        <>
          {many(2, (k) => (
            <g
              transform={k ? "translate(200 0) scale(-1 1)" : ""}
              color="#c6b575"
            >
              {sprig(23, 95, 11)}
              {sprig(23, 45, 75)}
              {sprig(25, 194, 165)}
              {sprig(20, 252, 109)}
              {[
                [31, 32],
                [49, 44],
                [26, 74],
                [44, 243],
                [27, 268],
                [65, 267],
              ].map(([x, y], j) => (
                <g
                  key={j}
                  transform={`translate(${x} ${y}) scale(${j % 2 ? 0.65 : 1})`}
                >
                  {many(9, (h) => (
                    <ellipse
                      rx="3.6"
                      ry="7"
                      cy="-7"
                      transform={"rotate(" + h * 40 + ")"}
                      fill={j % 2 ? "#f2a88c" : ink}
                    />
                  ))}
                  <circle r="4" fill={bg} />
                </g>
              ))}
            </g>
          ))}
          <path
            d="M76 68Q100 62 100 80Q100 62 124 68M76 212Q100 218 100 200Q100 218 124 212"
            stroke={gold}
            fill="none"
          />
        </>
      )}
      {i === 1 && (
        <g color="#96b88b">
          <circle cx="100" cy="176" r="48" fill="#efae78" />
          <path d="M16 233Q87 171 184 216V244H16" fill="#96b88b" />
          <path d="M50 223V182L74 160L97 182V223M97 183H150V223H97" />
          <path d="M76 160H129L154 183H98Z" fill="#b45338" />
          {many(4, (j) => (
            <path d={`M${68 + 21 * j} 193h9v17h-9z`} fill={bg} />
          ))}
          {sprig(39, 232, -10)}
          {sprig(161, 232, 10)}
        </g>
      )}
      {i === 2 && (
        <g>
          {many(22, (k) => (
            <path
              d={`M100 215L${16 + k * 8} 125`}
              stroke={gold}
              strokeWidth=".7"
            />
          ))}
          <circle cx="100" cy="204" r="20" fill="#90c4aa" />
          {many(15, (k) => (
            <path
              d={`M${17 + 11 * k} 232v-${((k * 19) % 33) + 7}h9V232Z`}
              fill={gold}
            />
          ))}
          {many(5, (k) => (
            <path d={`M25 ${236 + k * 3}h150`} stroke={gold} strokeWidth=".7" />
          ))}
        </g>
      )}
      {i === 3 && (
        <g color="#d8ce93">
          <circle cx="100" cy="189" r="50" fill="#254967" />
          {many(15, (k) => (
            <circle cx={35 + 9 * k} cy={153 + ((k * 21) % 74)} r="1.5" />
          ))}
          <path d="M69 228Q61 198 94 190Q76 149 92 156L109 183Q105 138 118 158L121 184Q153 211 122 205L111 228Z" />
          <circle cx="119" cy="193" r="2.5" fill={bg} />
          {sprig(52, 236, -16)}
          {sprig(148, 236, 16)}
        </g>
      )}
      {i === 4 && (
        <>
          <circle cx="100" cy="181" r="61" fill="#ffe0a0" />
          <ellipse cx="100" cy="186" rx="26" ry="40" />
          {many(3, (k) => (
            <path
              d={`M52 ${145 + k * 31}l9 18 39 18 39-18 9-18`}
              stroke={ink}
              strokeWidth="4"
              fill="none"
            />
          ))}
          <path d="M100 165V230" stroke={bg} />
        </>
      )}
      {i === 5 && (
        <>
          <circle cx="99" cy="147" r="38" fill="#ebac77" />
          <path d="M21 190Q44 140 96 177T163 158L144 136L169 146L184 126Q177 225 21 190" />
          {many(7, (k) => (
            <path
              d={`M17 ${202 + k * 6}q21 -8 42 0t42 0t42 0t40 0`}
              stroke="#90cbc6"
              fill="none"
            />
          ))}
        </>
      )}
      <g textAnchor="middle" fontFamily="Georgia,serif">
        <text x="100" y={i ? 269 : 237} fontSize="12">
          {a}
        </text>
        {lines.split("|").map((line, k) => (
          <text
            key={k}
            x="100"
            y={(i === 0 ? 115 : i === 3 ? 55 : 68) + k * (i === 3 ? 26 : 33)}
            fontSize={line === "and" ? 19 : Math.min(35, 285 / line.length)}
            fontStyle={line === "and" ? "italic" : "normal"}
          >
            {line}
          </text>
        ))}
      </g>
      <defs>
        <linearGradient id={binding + "binding"}>
          {[
            [0, "#180e09", 0.6],
            [0.018, "#fff4c5", 0.22],
            [0.043, "#130a08", 0.48],
            [0.057, "#fff9d9", 0.32],
            [0.08, "#fff9eb", 0.06],
            [0.45, "#fff9eb", 0],
            [0.967, "#180d01", 0.08],
            [0.992, "#281809", 0.32],
            [1, "#fffced", 0.36],
          ].map(([o, c, a]) => (
            <stop key={o} offset={o} stopColor={c} stopOpacity={a} />
          ))}
        </linearGradient>
        <linearGradient id={binding + "light"} x2=".52" y2="1">
          <stop stopColor="#fff4c4" stopOpacity=".21" />
          <stop offset=".4" stopColor="#fff8d6" stopOpacity=".02" />
          <stop offset="1" stopColor="#190d06" stopOpacity=".23" />
        </linearGradient>
        <pattern
          id={binding + "grain"}
          width="3"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0H3 M0 2H3"
            stroke="#fffbe0"
            strokeWidth=".6"
            opacity=".16"
          />
          <path d="M1 0V4" stroke="#170607" strokeWidth=".6" opacity=".19" />
        </pattern>
      </defs>
      {["light", "grain", "binding"].map((k) => (
        <rect
          key={k}
          width="200"
          height="300"
          fill={"url(#" + binding + k + ")"}
        />
      ))}
    </svg>
  );
}
