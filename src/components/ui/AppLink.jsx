import { cn } from "../../lib/cn";

/**
 * Tautan internal berbasis hash (mis. to="/users/3" -> #/users/3).
 * Dipakai karena react-router tidak dipakai di project ini.
 */
export default function AppLink({ to, className = "", children, ...props }) {
  const href = to.startsWith("#") ? to : `#${to.startsWith("/") ? to : `/${to}`}`;

  return (
    <a href={href} className={cn("transition-colors", className)} {...props}>
      {children}
    </a>
  );
}
