import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, X, AlertTriangle } from 'lucide-react';
import React from 'react';

const ConfirmationModal = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    type = "danger", // danger, warning, info, success
    icon: Icon = LogOut, // Default icon
    singleButton = false
}) => {
    // Determine colors based on type
    const getColors = () => {
        switch (type) {
            case 'danger':
                return {
                    iconBg: 'bg-red-100 dark:bg-red-500/10',
                    iconColor: 'text-red-600 dark:text-red-500',
                    confirmBtn: 'bg-red-600 hover:bg-red-700 shadow-red-600/20',
                    blob: 'bg-red-500/10'
                };
            case 'warning':
                return {
                    iconBg: 'bg-amber-100 dark:bg-amber-500/10',
                    iconColor: 'text-amber-600 dark:text-amber-500',
                    confirmBtn: 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20',
                    blob: 'bg-amber-500/10'
                };
            case 'success':
                return {
                    iconBg: 'bg-green-100 dark:bg-green-500/10',
                    iconColor: 'text-green-600 dark:text-green-500',
                    confirmBtn: 'bg-green-600 hover:bg-green-700 shadow-green-600/20',
                    blob: 'bg-green-500/10'
                };
            default:
                return {
                    iconBg: 'bg-primary/10',
                    iconColor: 'text-primary',
                    confirmBtn: 'bg-primary hover:bg-primary/90 shadow-primary/20',
                    blob: 'bg-primary/10'
                };
        }
    };

    const colors = getColors();

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="relative bg-card border border-border rounded-2xl p-8 shadow-2xl max-w-sm w-full text-center overflow-hidden"
                    >
                        {/* Decorative background blob */}
                        <div className={`absolute top-0 right-0 w-32 h-32 ${colors.blob} rounded-full blur-3xl pointer-events-none -mr-16 -mt-16`} />
                        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -ml-16 -mb-16" />

                        <div className={`w-16 h-16 ${colors.iconBg} rounded-full flex items-center justify-center mx-auto mb-6`}>
                            <Icon className={`w-8 h-8 ${colors.iconColor}`} />
                        </div>

                        <h3 className="text-2xl font-bold text-foreground mb-2">{title}</h3>
                        <p className="text-muted-foreground mb-8">
                            {message}
                        </p>

                        <div className="flex gap-4">
                            {!singleButton && (
                                <button
                                    onClick={onClose}
                                    className="flex-1 py-3 px-4 bg-muted text-foreground rounded-xl font-medium transition-colors hover:bg-muted/80"
                                >
                                    {cancelText}
                                </button>
                            )}
                            <button
                                onClick={onConfirm}
                                className={`flex-1 py-3 px-4 text-white rounded-xl font-medium transition-colors shadow-lg ${colors.confirmBtn}`}
                            >
                                {confirmText}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ConfirmationModal;
