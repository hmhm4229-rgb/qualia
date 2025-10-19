/**
 * Haptic Feedback Utility
 * Provides consistent haptic/vibration feedback across the app
 * Uses Vibration API for mobile devices
 */

// Check if vibration API is available
const isVibrationSupported = (): boolean => {
  return typeof window !== 'undefined' && 'vibrate' in navigator;
};

/**
 * Haptic feedback patterns
 */
export const HapticPattern = {
  // Light interactions (10-15ms)
  LIGHT: 10,
  TAP: 12,
  TOGGLE: 10,

  // Medium interactions (20-30ms)
  MEDIUM: 20,
  CLICK: 25,
  SELECT: 20,

  // Success patterns
  SUCCESS: [15, 30, 15, 30, 15] as number[], // 3 quick pulses
  CORRECT: [20, 40, 20, 40, 20] as number[], // Stronger success

  // Error/Warning patterns
  ERROR: 35, // Single strong pulse
  WARNING: [25, 50, 25, 50, 25] as number[], // 2-3 warning pulses
  WRONG: 40, // Strong wrong answer feedback

  // Special patterns
  REVEAL: 15, // Content reveal
  COMPLETION: [30, 50, 30, 50, 30, 50, 30] as number[], // Major completion
  NAVIGATION: 8, // Subtle navigation
} as const;

/**
 * Trigger haptic feedback
 * @param pattern - Vibration pattern (number or array of numbers)
 */
export const haptic = (pattern: number | number[]): void => {
  if (!isVibrationSupported()) {
    return;
  }

  try {
    navigator.vibrate(pattern);
  } catch (error) {
    // Silently fail if vibration is not supported or blocked
    console.debug('[Haptics] Vibration failed:', error);
  }
};

/**
 * Stop any ongoing vibration
 */
export const stopHaptic = (): void => {
  if (!isVibrationSupported()) {
    return;
  }

  try {
    navigator.vibrate(0);
  } catch (error) {
    console.debug('[Haptics] Stop vibration failed:', error);
  }
};

/**
 * Convenience functions for common interactions
 */
export const haptics = {
  // Quiz/Drill interactions
  selectAnswer: () => haptic(HapticPattern.TAP),
  submitAnswer: () => haptic(HapticPattern.MEDIUM),
  correctAnswer: () => haptic(HapticPattern.CORRECT),
  wrongAnswer: () => haptic(HapticPattern.WRONG),
  nextQuestion: () => haptic(HapticPattern.LIGHT),

  // Flashcard interactions
  showAnswer: () => haptic(HapticPattern.REVEAL),
  flashcardCorrect: () => haptic(HapticPattern.SUCCESS),
  flashcardWrong: () => haptic(HapticPattern.TAP),

  // Form interactions
  formSubmit: () => haptic(HapticPattern.MEDIUM),
  formSuccess: () => haptic(HapticPattern.SUCCESS),
  formError: () => haptic(HapticPattern.ERROR),

  // Navigation
  navigate: () => haptic(HapticPattern.NAVIGATION),
  tabSwitch: () => haptic(HapticPattern.TAP),
  modalOpen: () => haptic(HapticPattern.MEDIUM),
  modalClose: () => haptic(HapticPattern.LIGHT),

  // UI interactions
  toggle: () => haptic(HapticPattern.TOGGLE),
  buttonClick: () => haptic(HapticPattern.CLICK),
  lightTap: () => haptic(HapticPattern.LIGHT),

  // Special events
  completion: () => haptic(HapticPattern.COMPLETION),
  warning: () => haptic(HapticPattern.WARNING),
  success: () => haptic(HapticPattern.SUCCESS),
  error: () => haptic(HapticPattern.ERROR),

  // Stop vibration
  stop: stopHaptic,
};

/**
 * Higher-order function to add haptics to event handlers
 * @param handler - Original event handler
 * @param pattern - Haptic pattern to trigger
 * @returns New handler with haptics
 */
export const withHaptics = <T extends (...args: any[]) => any>(
  handler: T,
  pattern: number | number[] = HapticPattern.TAP
): T => {
  return ((...args: any[]) => {
    haptic(pattern);
    return handler(...args);
  }) as T;
};

export default haptics;
