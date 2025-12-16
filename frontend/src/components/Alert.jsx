import React from 'react';

export default function Alert({ type, message, onClose }) {
  const bgColor = {
    success: 'bg-success/20 text-success border-success',
    error: 'bg-danger/20 text-danger border-danger',
    warning: 'bg-warning/20 text-warning border-warning',
    info: 'bg-primary/20 text-primary border-primary'
  }[type];

  return (
    <div className={`p-4 rounded-lg border ${bgColor} flex justify-between items-center`}>
      <span>{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          className="text-xl leading-none hover:opacity-70"
        >
          ×
        </button>
      )}
    </div>
  );
}
