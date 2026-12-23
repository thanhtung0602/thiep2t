import React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, X } from 'lucide-react';
import { AuthFormPanel } from './AuthFormPanel';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
  onAuthenticated?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
  onAuthenticated,
}) => {
  const modal = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 16 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#C5A059]/35 bg-white p-6 shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6B645C] hover:bg-black/5"
              aria-label="Đóng"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F3ECE7] text-[#C5A059]">
                <Heart className="h-5 w-5 fill-current" />
              </div>
              <h2 className="mt-3 font-serif text-2xl font-semibold text-[#1F1F1F]">
                Tài Khoản Thiệp 2T
              </h2>
              <p className="mt-1 text-xs text-[#6B645C]">
                Lưu trữ thiệp cưới trọn đời và quản lý danh sách khách mời RSVP
              </p>
            </div>

            <AuthFormPanel
              initialMode={initialMode}
              onSuccess={() => {
                onAuthenticated?.();
                onClose();
              }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return modal;
  return createPortal(modal, document.body);
};
