import { onAuthStateChanged } from "firebase/auth";
import { create } from "zustand";
import { firebaseAuth, firebaseConfigured } from "../firebase/config";
import {
  requestPasswordReset,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
} from "../firebase/authService";

let authUnsubscribe = null;
let authInitTimeout = null;

export const useAuthStore = create((set) => ({
  user: null,
  initializing: true,
  authError: null,

  startAuthListener: () => {
    if (authUnsubscribe) return authUnsubscribe;
    authUnsubscribe = null;

    set({ initializing: true, authError: null });
    if (!firebaseConfigured || !firebaseAuth) {
      set({
        initializing: false,
        authError: new Error(
          "Firebase is not configured. Set VITE_FIREBASE_* env vars and restart the dev server.",
        ),
      });
      authUnsubscribe = () => {};
      return authUnsubscribe;
    }

    if (authInitTimeout) clearTimeout(authInitTimeout);
    authInitTimeout = setTimeout(() => {
      set({
        initializing: false,
        authError: new Error(
          "Auth initialization timed out. Restart the dev server and verify Firebase Auth is enabled for this project.",
        ),
      });
    }, 15000);

    const rawUnsubscribe = onAuthStateChanged(
      firebaseAuth,
      (user) => {
        if (authInitTimeout) {
          clearTimeout(authInitTimeout);
          authInitTimeout = null;
        }
        set({ user: user ?? null, initializing: false, authError: null });
      },
      (error) => {
        if (authInitTimeout) {
          clearTimeout(authInitTimeout);
          authInitTimeout = null;
        }
        set({
          initializing: false,
          authError: new Error(
            error?.message ?? "Unable to initialize authentication.",
          ),
        });
      },
    );

    authUnsubscribe = () => {
      try {
        rawUnsubscribe?.();
      } finally {
        if (authInitTimeout) {
          clearTimeout(authInitTimeout);
          authInitTimeout = null;
        }
        authUnsubscribe = null;
      }
    };

    return authUnsubscribe;
  },

  signUp: async ({ email, password, fullName }) => {
    set({ authError: null });
    try {
      await signUpWithEmail({ email, password, fullName });
    } catch (error) {
      set({ authError: error });
      throw error;
    }
  },

  signIn: async ({ email, password, keepMeLoggedIn }) => {
    set({ authError: null });
    try {
      await signInWithEmail({ email, password, keepMeLoggedIn });
    } catch (error) {
      set({ authError: error });
      throw error;
    }
  },

  signOut: async () => {
    set({ authError: null });
    try {
      await signOutUser();
    } catch (error) {
      set({ authError: error });
      throw error;
    }
  },

  resetPassword: async (email) => {
    set({ authError: null });
    try {
      await requestPasswordReset(email);
    } catch (error) {
      set({ authError: error });
      throw error;
    }
  },
}));
