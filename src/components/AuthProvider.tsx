import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  checkIsAdmin,
  fetchVetProfile,
  reactivateMemberAccount,
  softDeleteMemberAccount,
  syncUserOnLogin,
} from '../lib/firestoreService';
import type { UserProfile, VetProfile } from '../lib/types';

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  vetProfile: VetProfile | null;
  isVet: boolean;
  isAdmin: boolean;
  authBusy: boolean;
  authError: string;
  signInWithGoogle: () => Promise<UserProfile | null>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  reactivateAccount: () => Promise<void>;
  deleteAccount: (reason: string) => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [vetProfile, setVetProfile] = useState<VetProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setVetProfile(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      try {
        const [adminStatus, vet, synced] = await Promise.all([
          checkIsAdmin(user),
          fetchVetProfile(user),
          syncUserOnLogin(user),
        ]);
        setIsAdmin(adminStatus);
        setVetProfile(vet);
        setProfile(synced);
      } catch (err) {
        console.error('Failed syncing user profile:', err);
        setAuthError('Could not load your account profile. Please try again.');
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<UserProfile | null> => {
    setAuthBusy(true);
    setAuthError('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const [adminStatus, vet, synced] = await Promise.all([
        checkIsAdmin(cred.user),
        fetchVetProfile(cred.user),
        syncUserOnLogin(cred.user),
      ]);
      setFirebaseUser(cred.user);
      setIsAdmin(adminStatus);
      setVetProfile(vet);
      setProfile(synced);
      return synced;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in was cancelled.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError('Unable to complete Google sign-in. Please allow popups and try again.');
      }
      return null;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setProfile(null);
      setVetProfile(null);
      setIsAdmin(false);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!firebaseUser) return;
    try {
      const { doc, getDoc } = await import('firebase/firestore');
      const { db } = await import('../lib/firebase');
      const [snap, vet] = await Promise.all([
        getDoc(doc(db, 'users', firebaseUser.uid)),
        fetchVetProfile(firebaseUser),
      ]);
      if (snap.exists()) {
        setProfile(snap.data() as UserProfile);
      }
      setVetProfile(vet);
    } catch (err) {
      console.error('Refresh profile failed:', err);
    }
  }, [firebaseUser]);

  const reactivateAccount = useCallback(async () => {
    if (!firebaseUser) return;
    setAuthBusy(true);
    setAuthError('');
    try {
      const restored = await reactivateMemberAccount(firebaseUser);
      setProfile(restored);
    } catch {
      setAuthError('Could not reactivate your account right now.');
    } finally {
      setAuthBusy(false);
    }
  }, [firebaseUser]);

  const deleteAccount = useCallback(
    async (reason: string) => {
      if (!profile) return;
      setAuthBusy(true);
      setAuthError('');
      try {
        await softDeleteMemberAccount(profile, reason);
        await signOut(auth);
        setProfile(null);
        setVetProfile(null);
        setIsAdmin(false);
      } catch {
        setAuthError('Could not delete your account right now.');
      } finally {
        setAuthBusy(false);
      }
    },
    [profile]
  );

  const isVet = Boolean(vetProfile && vetProfile.status === 'active') || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        vetProfile,
        isVet,
        isAdmin,
        authBusy,
        authError,
        signInWithGoogle,
        logout,
        refreshProfile,
        reactivateAccount,
        deleteAccount,
        clearAuthError: () => setAuthError(''),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
