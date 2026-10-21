import { Check, Leaf, X } from "lucide-react";

export function AppFooter({
  notice,
  setNotice,
  setPage,
}) {
  return (
    <>
      <footer className="footer">
        <a
          className="brand footer-brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setPage("discover");
          }}
        >
          <span className="brand-mark">
            <Leaf size={18} />
          </span>
          <span>
            food<span className="brand-light">share</span>
          </span>
        </a>
        <p>Good food deserves a second home.</p>
        <span className="footer-copy">
          Made with care for the communities we share.
        </span>
      </footer>
      {notice && (
        <div className="toast">
          <span>
            <Check size={14} />
          </span>
          {notice}
          <button onClick={() => setNotice("")}>
            <X size={14} />
          </button>
        </div>
      )}
    </>
  );
}
