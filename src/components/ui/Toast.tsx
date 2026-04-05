import React, { useEffect, useState, useRef } from "react";
import { Check } from "lucide-react";

interface ToastProps {
  message: string;
  visible: boolean;
  onHide: () => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({ message, visible, onHide, duration = 2500 }) => {
  const [show, setShow] = useState(false);
  const onHideRef = useRef(onHide);
  onHideRef.current = onHide;

  useEffect(() => {
    if (visible) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        setTimeout(() => onHideRef.current(), 500);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, duration]);

  if (!visible && !show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-8 left-1/2 z-50 flex items-center gap-2.5 px-5 py-3 rounded-2xl text-sm font-semibold text-white"
      style={{
        transform: `translateX(-50%) translateY(${show ? "0" : "12px"}) scale(${show ? "1" : "0.97"})`,
        transition: "opacity 400ms cubic-bezier(0.16,1,0.3,1), transform 500ms cubic-bezier(0.16,1,0.3,1)",
        opacity: show ? 1 : 0,
        background: "linear-gradient(135deg, #5A9E6F, #4A8A5E)",
        boxShadow: "0 8px 32px rgba(90,158,111,0.35), 0 2px 8px rgba(0,0,0,0.1)",
        backdropFilter: "blur(12px)",
      }}
    >
      <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.2)" }}>
        <Check size={12} strokeWidth={3} />
      </div>
      {message}
    </div>
  );
};

export default Toast;
