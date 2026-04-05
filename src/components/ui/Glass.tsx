import React from "react";
import { useTheme } from "../../context/ThemeContext";

interface GlassProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const Glass = React.forwardRef<HTMLDivElement, GlassProps>(
  ({ children, className = "", style = {} }, ref) => {
    const { theme, isDark } = useTheme();
    return (
      <div
        ref={ref}
        style={{
          background: theme.glass,
          backdropFilter: theme.glassBlur,
          WebkitBackdropFilter: theme.glassBlur,
          border: `1px solid ${theme.glassBorder}`,
          boxShadow: isDark
            ? "0 2px 16px rgba(0,4,15,0.3), inset 0 1px 0 rgba(255,255,255,0.04), inset 0 -1px 0 rgba(0,0,0,0.1)"
            : "0 1px 2px rgba(20,40,70,0.04), 0 4px 20px rgba(20,40,70,0.03), inset 0 1px 0 rgba(255,255,255,0.7)",
          borderRadius: 16,
          ...style,
        }}
        className={`relative overflow-hidden transition-all duration-500 ease-out ${className}`}
      >
        {/* Top highlight line */}
        <div
          className="absolute top-0 left-4 right-4 pointer-events-none"
          style={{
            height: 1,
            background: isDark
              ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)"
              : "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)",
          }}
        />
        <div className="relative z-10">{children}</div>
      </div>
    );
  }
);

Glass.displayName = "Glass";

export default Glass;
