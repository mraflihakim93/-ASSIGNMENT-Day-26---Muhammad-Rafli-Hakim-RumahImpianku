import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";

/**
 * Tautan internal berbasis react-router (mis. to="/users/3").
 * Dipakai agar navigasi konsisten dengan BrowserRouter.
 */
export default function AppLink({ to, className = "", children, ...props }) {
  return (
    <Link to={to} className={cn("transition-colors", className)} {...props}>
      {children}
    </Link>
  );
}
