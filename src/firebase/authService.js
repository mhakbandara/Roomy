import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  browserLocalPersistence,
  browserSessionPersistence,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { firebaseAuth, firestoreDb } from "./config";

function assertFirebaseConfigured() {
  if (!firebaseAuth || !firestoreDb) {
    throw new Error(
      "Firebase is not configured. Set VITE_FIREBASE_* env vars and restart the dev server.",
    );
  }
}

function authErrorMessage(error) {
  const code = `${error?.code ?? ""}`;
  if (!code.startsWith("auth/"))
    return error?.message ?? "Authentication error.";

  if (code === "auth/invalid-credential") return "Invalid email or password.";
  if (code === "auth/user-not-found") return "No account found for this email.";
  if (code === "auth/wrong-password") return "Invalid email or password.";
  if (code === "auth/invalid-email") return "Enter a valid email address.";
  if (code === "auth/user-disabled") return "This account has been disabled.";
  if (code === "auth/too-many-requests")
    return "Too many attempts. Try again later.";
  if (code === "auth/network-request-failed")
    return "Network error. Check your connection and try again.";
  if (code === "auth/operation-not-allowed")
    return "Email/password sign-in is not enabled for this Firebase project.";
  if (code === "auth/unauthorized-domain")
    return "This domain is not authorized for Firebase Auth. Add localhost to Authorized domains.";
  if (code === "auth/email-already-in-use")
    return "An account already exists for this email. Try logging in.";
  if (code === "auth/weak-password")
    return "Password is too weak. Use at least 6 characters.";

  return error?.message ?? "Authentication error.";
}

export async function signUpWithEmail({ email, password, fullName }) {
  assertFirebaseConfigured();
  let credential;
  try {
    credential = await createUserWithEmailAndPassword(
      firebaseAuth,
      email,
      password,
    );
  } catch (error) {
    throw new Error(authErrorMessage(error));
  }

  try {
    await setDoc(doc(firestoreDb, "users", credential.user.uid), {
      uid: credential.user.uid,
      fullName: fullName ?? "",
      email: credential.user.email ?? email,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    throw new Error(error?.message ?? "Unable to create user profile.");
  }

  return credential.user;
}

export async function signInWithEmail({ email, password, keepMeLoggedIn }) {
  assertFirebaseConfigured();
  const preferred = keepMeLoggedIn
    ? browserLocalPersistence
    : browserSessionPersistence;
  try {
    await setPersistence(firebaseAuth, preferred);
  } catch (error) {
    try {
      await setPersistence(firebaseAuth, browserSessionPersistence);
    } catch {
      throw new Error(authErrorMessage(error));
    }
  }

  try {
    const credential = await signInWithEmailAndPassword(
      firebaseAuth,
      email,
      password,
    );
    return credential.user;
  } catch (error) {
    throw new Error(authErrorMessage(error));
  }
}

export async function signOutUser() {
  assertFirebaseConfigured();
  await signOut(firebaseAuth);
}

export async function requestPasswordReset(email) {
  assertFirebaseConfigured();
  try {
    await sendPasswordResetEmail(firebaseAuth, email);
  } catch (error) {
    throw new Error(authErrorMessage(error));
  }
}
