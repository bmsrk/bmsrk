import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CloseIcon } from '../common/Icons';

interface InteractiveModePopupProps {
  onActivate: () => void;
  onDismiss: () => void;
}

/**
 * Non-intrusive top-right popup prompting users to open interactive mode.
 * - Appears after a short delay
 * - Auto-dismisses after 15s if not interacted with
 * - Dismissible via close button or ESC key
 * - Does NOT block page content (no backdrop)
 */
const InteractiveModePopup: React.FC<InteractiveModePopupProps> = ({ onActivate, onDismiss }) => {
  const [isVisible, setIsVisible] = useState(false);
  const autoDismissTimerRef = useRef<NodeJS.Timeout | null>(null);
  const onDismissRef = useRef(onDismiss);
  const onActivateRef = useRef(onActivate);

  useEffect(() => {
    onDismissRef.current = onDismiss;
    onActivateRef.current = onActivate;
  }, [onDismiss, onActivate]);

  const handleClose = useCallback(() => {
    setIsVisible(false);
    setTimeout(() => {
      onDismissRef.current();
    }, 300);
  }, []);

  const handleActivate = useCallback(() => {
    setIsVisible(false);
    setTimeout(() => {
      onActivateRef.current();
    }, 300);
  }, []);

  // Appear after short delay
  useEffect(() => {
    const appearTimer = setTimeout(() => {
      setIsVisible(true);
    }, 800);
    return () => clearTimeout(appearTimer);
  }, []);

  // Auto-dismiss after 15s
  useEffect(() => {
    if (isVisible) {
      autoDismissTimerRef.current = setTimeout(() => {
        handleClose();
      }, 15000);
    }
    return () => {
      if (autoDismissTimerRef.current) {
        clearTimeout(autoDismissTimerRef.current);
        autoDismissTimerRef.current = null;
      }
    };
  }, [isVisible, handleClose]);

  // ESC key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClose]);

  return (
    <div
      className={`fixed top-16 right-4 z-[100] no-print transition-all duration-300 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
      }`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="interactive-mode-title"
    >
      <div className="bg-white border border-[#0078d4] rounded-lg shadow-lg w-[300px]">
        <div className="p-4 pr-10">
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close popup"
          >
            <CloseIcon className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-[#0078d4] rounded-full flex items-center justify-center flex-shrink-0">
              <svg
                className="w-4 h-4 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 id="interactive-mode-title" className="text-sm font-semibold text-[#201f1e]">
              Interactive Mode Available
            </h3>
          </div>

          <p className="text-xs text-[#605e5c] mb-3">
            Explore projects, skills, and experience with an interactive Dynamics 365-style
            interface.
          </p>

          <button
            onClick={handleActivate}
            className="w-full px-4 py-2 text-sm font-semibold text-white bg-[#0078d4] hover:bg-[#106ebe] rounded transition-colors"
            aria-label="Open interactive mode"
          >
            Open Interactive Mode
          </button>
        </div>
      </div>
    </div>
  );
};

export default InteractiveModePopup;
