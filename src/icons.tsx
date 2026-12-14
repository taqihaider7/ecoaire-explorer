const paths = {
  network:
    "M12 9a3 3 0 1 1 0 6 3 3 0 1 1 0-6ZM5 2a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5ZM20 5a2 2 0 1 1 0 4 2 2 0 1 1 0-4ZM9 18a2 2 0 1 1 0 4 2 2 0 1 1 0-4ZM7 6.5l3 3.2M14.7 10.4l3.5-2.2M11 15l-1.3 3",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  fit: "M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5",
  check: "m5 12 5 5 9-10",
  back: "M21 12H4m7-7-7 7 7 7",
  book: "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  compare: "M3 4h7v16H3ZM14 4h7v16h-7Z",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  out: "M6 18 18 6M6 6h12v12",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  mount: "M2 20 10 5l4 7 3-5 5 13ZM7 11l3 2 3-2",
  x: "M5 5 19 19M19 5 5 19",
  download: "M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5",
  wave: "M2 7q3-3 7 0t7 0q3-3 6 0M2 12q3-3 7 0t7 0q3-3 6 0M2 17q3-3 7 0t7 0q3-3 6 0",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      className="ic"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
