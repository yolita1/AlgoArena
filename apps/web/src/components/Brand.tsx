import homeLogoUrl from "../assets/algo-arena-home.png";

export default function Brand({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="brand brand--compact" aria-label="Algo Arena">
        <span className="brand-wordmark brand-wordmark--plain">
          ALGO<span className="brand-slash">//</span>ARENA
        </span>
      </div>
    );
  }

  return (
    <div className="brand-lockup" aria-label="Algo Arena">
      <img className="brand-logo-img brand-logo-img--home" src={homeLogoUrl} alt="Logo Algo Arena" />
    </div>
  );
}
