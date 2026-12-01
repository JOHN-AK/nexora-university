import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

/**
 * Premium Card Component
 * Responsive card with hover effects and variants
 */
const Card = ({
  children,
  variant = 'default',
  hoverable = false,
  padding = 'default',
  className,
  onClick,
  ...props
}) => {
  const baseStyles = 'bg-white rounded-2xl border transition-all';

  const variants = {
    default: 'border-gray-100 shadow-sm',
    elevated: 'border-gray-100 shadow-md',
    outlined: 'border-gray-200 shadow-none',
    ghost: 'border-transparent shadow-none',
  };

  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    default: 'p-6',
    lg: 'p-8',
  };

  const cardClasses = clsx(
    baseStyles,
    variants[variant],
    paddings[padding],
    hoverable && 'cursor-pointer hover:shadow-xl hover:-translate-y-1',
    onClick && 'cursor-pointer',
    className
  );

  const cardContent = (
    <div className={cardClasses} onClick={onClick} {...props}>
      {children}
    </div>
  );

  if (hoverable || onClick) {
    return (
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        {cardContent}
      </motion.div>
    );
  }

  return cardContent;
};

// Card sub-components for better composition
Card.Header = ({ children, className }) => (
  <div className={clsx('mb-4', className)}>
    {children}
  </div>
);

Card.Title = ({ children, className }) => (
  <h3 className={clsx('text-xl font-bold text-gray-900', className)}>
    {children}
  </h3>
);

Card.Description = ({ children, className }) => (
  <p className={clsx('text-sm text-gray-600 mt-1', className)}>
    {children}
  </p>
);

Card.Body = ({ children, className }) => (
  <div className={className}>
    {children}
  </div>
);

Card.Footer = ({ children, className }) => (
  <div className={clsx('mt-4 pt-4 border-t border-gray-100', className)}>
    {children}
  </div>
);

export default Card;
