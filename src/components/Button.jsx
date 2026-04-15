import React from 'react';
import { cn } from '../lib/utils';
import { motion } from 'framer-motion';

const Button = React.forwardRef(({ className, variant = 'default', size = 'default', children, ...props }, ref) => {
  const baseStyles = "inline-flex items-center justify-center rounded-sm text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50";
  
  const variants = {
    default: "bg-primary text-white hover:bg-primary/90 shadow-[0_0_15px_rgba(255,69,0,0.3)] hover:shadow-[0_0_20px_rgba(255,69,0,0.5)]",
    outline: "border border-white/20 bg-transparent hover:bg-white/5 text-gray-200",
    ghost: "hover:bg-white/5 text-gray-300 hover:text-white",
    secondary: "bg-[#1A233A] text-white hover:bg-[#1A233A]/80 border border-white/10",
  };

  const sizes = {
    default: "h-10 px-6 py-2",
    sm: "h-8 rounded-sm px-3 text-xs",
    lg: "h-12 rounded-sm px-8 text-base",
    icon: "h-9 w-9",
  };

  return (
    <motion.button
      ref={ref}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </motion.button>
  );
});

Button.displayName = "Button";

export { Button };
