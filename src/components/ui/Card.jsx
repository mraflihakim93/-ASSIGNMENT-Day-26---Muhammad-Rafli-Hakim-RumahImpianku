import { cn } from "../../lib/cn";

export default function Card({ as: Tag = "div", interactive = false, className = "", children, ...props }) {
  return (
    <Tag
      {...props}
      className={cn(
        "rounded-xl2 border border-line bg-white",
        interactive && "transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-lift",
        className
      )}
    >
      {children}
    </Tag>
  );
}

export function CardBody({ className = "", children }) {
  return <div className={cn("p-5", className)}>{children}</div>;
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
      <div>
        <h3 className="text-[0.95rem]">{title}</h3>
        {subtitle && <p className="mt-0.5 text-[0.8rem] text-ink-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
