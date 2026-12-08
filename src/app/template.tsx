/**
 * Route template — remounts on every navigation, giving each page a soft
 * fade/rise entrance. The animation uses `backwards` fill (see globals.css)
 * so no transform lingers to break fixed overlays like the mobile menu.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-enter">{children}</div>;
}
