import { Check, X } from "lucide-react";
import { FoodShareLogo } from "./FoodShareLogo.jsx";

export function AppFooter({
  notice,
  setNotice,
  setPage,
  page,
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
          <FoodShareLogo />
        </a>
        {page !== "dashboard" && <p>Good food deserves a second home.</p>}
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
