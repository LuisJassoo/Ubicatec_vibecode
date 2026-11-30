import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  INITIAL_ITEMS,
  INITIAL_ORGANIZATIONS,
  normalizeCampusZone,
  type DirectoryItem,
  type Organization,
  type OrganizationInvite,
  type OrganizationMember,
  type OrganizationRole,
} from '../data/ubicatecData';
import { calculateApprovalMetrics } from '../utils/voting';

const STARTER_BASELINES: Record<string, { up: number; down: number }> = Object.fromEntries(
  INITIAL_ITEMS.map((item) => [
    item.id,
    { up: item.upvotesCount, down: item.downvotesCount },
  ])
);

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isPlatformAdmin: boolean;
  authModalOpen: boolean;
  authPromptReason: string;
  openAuthModal: (reason?: string) => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  items: DirectoryItem[];
  organizations: Organization[];
  userVotes: Record<string, 1 | -1>;
  userMemberships: Array<{ orgId: string; role: OrganizationRole }>;
  pendingInvites: OrganizationInvite[];
  savedIds: string[];
  attendingIds: string[];
  joinedIds: string[];
  toggleSave: (id: string) => Promise<void>;
  toggleAttend: (id: string) => Promise<void>;
  toggleJoin: (id: string) => Promise<void>;
  castVote: (item: DirectoryItem, value: 1 | -1) => Promise<void>;
  createListing: (listing: Omit<DirectoryItem, 'id' | 'approvalRate' | 'weightedScore' | 'upvotesCount' | 'downvotesCount'>) => Promise<void>;
  toggleFeatured: (item: DirectoryItem) => Promise<void>;
  toggleVerified: (item: DirectoryItem) => Promise<void>;
  deleteListing: (item: DirectoryItem) => Promise<void>;
  createOrganization: (input: {
    name: string;
    type: Organization['type'];
    description: string;
    zone: Organization['zone'];
  }) => Promise<string>;
  updateOrganization: (
    orgId: string,
    updates: Pick<Organization, 'name' | 'type' | 'description' | 'zone'>
  ) => Promise<void>;
  joinOrganizationAsMember: (org: Organization) => Promise<void>;
  inviteOrgMember: (
    org: Organization,
    email: string,
    role: Exclude<OrganizationRole, 'dueno'>
  ) => Promise<void>;
  acceptOrgInvite: (invite: OrganizationInvite) => Promise<void>;
  declineOrgInvite: (invite: OrganizationInvite) => Promise<void>;
  updateOrgMemberRole: (
    orgId: string,
    memberUid: string,
    role: Exclude<OrganizationRole, 'dueno'>
  ) => Promise<void>;
  removeOrgMember: (org: Organization, memberUid: string) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export const useFirebase = (): FirebaseContextValue => {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within FirebaseProvider');
  }
  return ctx;
};

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authPromptReason, setAuthPromptReason] = useState(
    'Inicia sesión con tu cuenta de Google para votar eventos, guardar favoritos y gestionar organizaciones.'
  );

  const [firestoreItems, setFirestoreItems] = useState<DirectoryItem[]>([]);
  const [firestoreOrgs, setFirestoreOrgs] = useState<Organization[]>([]);
  const [userVotes, setUserVotes] = useState<Record<string, 1 | -1>>({});
  const [userMemberships, setUserMemberships] = useState<
    Array<{ orgId: string; role: OrganizationRole }>
  >([]);
  const [pendingInvites, setPendingInvites] = useState<OrganizationInvite[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [attendingIds, setAttendingIds] = useState<string[]>([]);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);

  const isPlatformAdmin = Boolean(
    user?.email === 'lj715433@gmail.com' && user?.emailVerified
  );

  const openAuthModal = (reason?: string) => {
    setAuthPromptReason(
      reason ??
        'Inicia sesión con tu cuenta de Google para votar eventos, guardar favoritos y gestionar organizaciones.'
    );
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => setAuthModalOpen(false);

  // 1. Auth Listener & User Profile Sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser && nextUser.emailVerified) {
        const publicPath = `users/${nextUser.uid}/public/profile`;
        try {
          await setDoc(
            doc(db, 'users', nextUser.uid, 'public', 'profile'),
            {
              uid: nextUser.uid,
              displayName: nextUser.displayName || 'Usuario UBICATEC',
              photoURL: nextUser.photoURL || '',
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, publicPath);
        }

        const privateRef = doc(db, 'users', nextUser.uid, 'private', 'info');
        const privatePath = `users/${nextUser.uid}/private/info`;
        try {
          const snap = await getDoc(privateRef);
          if (!snap.exists()) {
            await setDoc(privateRef, {
              uid: nextUser.uid,
              email: nextUser.email || '',
              savedIds: [],
              attendingIds: [],
              joinedIds: [],
              updatedAt: serverTimestamp(),
            });
            setSavedIds([]);
            setAttendingIds([]);
            setJoinedIds([]);
          } else {
            const data = snap.data();
            setSavedIds(Array.isArray(data.savedIds) ? data.savedIds : []);
            setAttendingIds(Array.isArray(data.attendingIds) ? data.attendingIds : []);
            setJoinedIds(Array.isArray(data.joinedIds) ? data.joinedIds : []);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, privatePath);
        }
      } else {
        setUserVotes({});
        setUserMemberships([]);
        setPendingInvites([]);
        setSavedIds([]);
        setAttendingIds([]);
        setJoinedIds([]);
      }
    });

    return () => unsub();
  }, []);

  // 2. Public Listeners (Listings & Organizations)
  useEffect(() => {
    const listingsPath = 'listings';
    const unsubListings = onSnapshot(
      collection(db, listingsPath),
      (snapshot) => {
        const mapped: DirectoryItem[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          const baseline = STARTER_BASELINES[docSnap.id] ?? { up: 0, down: 0 };
          const up = baseline.up + (Number(d.upvotesCount) || 0);
          const down = baseline.down + (Number(d.downvotesCount) || 0);
          const metrics = calculateApprovalMetrics(up, down);

          return {
            id: docSnap.id,
            title: String(d.title ?? ''),
            category: d.category,
            categoryLabel: String(d.categoryLabel ?? ''),
            zone: normalizeCampusZone(d.zone),
            address: String(d.address ?? ''),
            schedule: String(d.schedule ?? ''),
            isOpenNow: Boolean(d.isOpenNow),
            isFeatured: Boolean(d.isFeatured),
            verified: Boolean(d.verified),
            rating: Number(d.rating ?? 4.8),
            reviewCount: Number(d.reviewCount ?? 1),
            summary: String(d.summary ?? ''),
            fullDescription: String(d.fullDescription ?? ''),
            contactEmail: String(d.contactEmail ?? ''),
            contactPhone: String(d.contactPhone ?? ''),
            visualVariant: d.visualVariant ?? 'cafe',
            mapCoords: {
              x: Number(d.mapX ?? 50),
              y: Number(d.mapY ?? 50),
            },
            organizationId: d.organizationId ? String(d.organizationId) : undefined,
            organizationName: d.organizationName ? String(d.organizationName) : undefined,
            createdByUid: d.createdByUid ? String(d.createdByUid) : undefined,
            upvotesCount: up,
            downvotesCount: down,
            approvalRate: metrics.approvalRate,
            weightedScore: metrics.weightedScore,
            eventDate: d.eventDate ? String(d.eventDate) : undefined,
            eventTime: d.eventTime ? String(d.eventTime) : undefined,
            membersCount: d.membersCount !== undefined ? Number(d.membersCount) : undefined,
            isFromFirestore: true,
          };
        });
        setFirestoreItems(mapped);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, listingsPath);
      }
    );

    const orgsPath = 'organizations';
    const unsubOrgs = onSnapshot(
      collection(db, orgsPath),
      (snapshot) => {
        const mapped: Organization[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            name: String(d.name ?? ''),
            type: d.type,
            description: String(d.description ?? ''),
            zone: normalizeCampusZone(d.zone),
            ownerUid: String(d.ownerUid ?? ''),
            verified: Boolean(d.verified),
            membersCount: Number(d.membersCount ?? 1),
            isFromFirestore: true,
          };
        });
        setFirestoreOrgs(mapped);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, orgsPath);
      }
    );

    return () => {
      unsubListings();
      unsubOrgs();
    };
  }, []);

  // 3. Authenticated User Votes & Invites Listeners
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      return;
    }

    const votesQuery = query(
      collectionGroup(db, 'votes'),
      where('uid', '==', user.uid)
    );
    const unsubVotes = onSnapshot(
      votesQuery,
      (snapshot) => {
        const nextVotes: Record<string, 1 | -1> = {};
        snapshot.docs.forEach((docSnap) => {
          const listingId = docSnap.ref.parent.parent?.id;
          const val = docSnap.data().value;
          if (listingId && (val === 1 || val === -1)) {
            nextVotes[listingId] = val;
          }
        });
        setUserVotes(nextVotes);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'collectionGroup/votes');
      }
    );

    let unsubInvites = () => {};
    if (user.email) {
      const invitesQuery = query(
        collectionGroup(db, 'invites'),
        where('email', '==', user.email)
      );
      unsubInvites = onSnapshot(
        invitesQuery,
        (snapshot) => {
          const nextInvites: OrganizationInvite[] = snapshot.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              orgId: String(d.orgId),
              orgName: String(d.orgName),
              email: String(d.email),
              role: d.role,
              invitedByUid: String(d.invitedByUid),
              orgOwnerUid: String(d.orgOwnerUid),
            };
          });
          setPendingInvites(nextInvites);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'collectionGroup/invites');
        }
      );
    }

    const membershipsQuery = query(
      collectionGroup(db, 'members'),
      where('uid', '==', user.uid)
    );
    const unsubMemberships = onSnapshot(
      membershipsQuery,
      (snapshot) => {
        const nextMemberships: Array<{ orgId: string; role: OrganizationRole }> = [];
        snapshot.docs.forEach((docSnap) => {
          const orgId = docSnap.ref.parent.parent?.id;
          const role = docSnap.data().role as OrganizationRole | undefined;
          if (orgId && role) {
            nextMemberships.push({ orgId, role });
          }
        });
        setUserMemberships(nextMemberships);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'collectionGroup/members');
      }
    );

    return () => {
      unsubVotes();
      unsubInvites();
      unsubMemberships();
    };
  }, [authReady, user]);

  // Merge Firestore items with starter catalog (Firestore overrides matching IDs)
  const items = useMemo(() => {
    const fsMap = new Map(firestoreItems.map((it) => [it.id, it]));
    const mergedStarter = INITIAL_ITEMS.map((starter) => fsMap.get(starter.id) ?? starter);
    const customFirestore = firestoreItems.filter(
      (it) => !INITIAL_ITEMS.some((starter) => starter.id === it.id)
    );
    return [...customFirestore, ...mergedStarter];
  }, [firestoreItems]);

  const organizations = useMemo(() => {
    const fsMap = new Map(firestoreOrgs.map((org) => [org.id, org]));
    const mergedStarter = INITIAL_ORGANIZATIONS.map((starter) => fsMap.get(starter.id) ?? starter);
    const customFirestore = firestoreOrgs.filter(
      (org) => !INITIAL_ORGANIZATIONS.some((starter) => starter.id === org.id)
    );
    return [...customFirestore, ...mergedStarter];
  }, [firestoreOrgs]);

  const signInWithGoogle = async (): Promise<boolean> => {
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
      return true;
    } catch (err) {
      console.error('Google Sign-In error:', err);
      return false;
    }
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  const updateUserPrivateArray = async (
    field: 'savedIds' | 'attendingIds' | 'joinedIds',
    nextArray: string[]
  ) => {
    if (!user) return;
    const path = `users/${user.uid}/private/info`;
    try {
      await updateDoc(doc(db, 'users', user.uid, 'private', 'info'), {
        [field]: nextArray.slice(0, 100),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const toggleSave = async (id: string) => {
    if (!user) {
      openAuthModal('Inicia sesión con Google para guardar lugares y eventos en tu cuenta.');
      return;
    }
    const next = savedIds.includes(id)
      ? savedIds.filter((item) => item !== id)
      : [...savedIds, id];
    setSavedIds(next);
    await updateUserPrivateArray('savedIds', next);
  };

  const toggleAttend = async (id: string) => {
    if (!user) {
      openAuthModal('Inicia sesión con Google para confirmar tu asistencia a eventos.');
      return;
    }
    const next = attendingIds.includes(id)
      ? attendingIds.filter((item) => item !== id)
      : [...attendingIds, id];
    setAttendingIds(next);
    await updateUserPrivateArray('attendingIds', next);
  };

  const toggleJoin = async (id: string) => {
    if (!user) {
      openAuthModal('Inicia sesión con Google para seguir comunidades y proyectos.');
      return;
    }
    const next = joinedIds.includes(id)
      ? joinedIds.filter((item) => item !== id)
      : [...joinedIds, id];
    setJoinedIds(next);
    await updateUserPrivateArray('joinedIds', next);
  };

  const castVote = async (item: DirectoryItem, value: 1 | -1) => {
    if (!user) {
      openAuthModal('Inicia sesión con Google para votar con manita arriba o abajo.');
      return;
    }

    const listingRef = doc(db, 'listings', item.id);
    const voteRef = doc(db, 'listings', item.id, 'votes', user.uid);
    const listingPath = `listings/${item.id}`;

    // If starter item is not yet persisted in Firestore, initialize it cleanly first
    if (!item.isFromFirestore) {
      try {
        await setDoc(listingRef, {
          title: item.title,
          category: item.category,
          categoryLabel: item.categoryLabel,
          zone: item.zone,
          address: item.address,
          schedule: item.schedule,
          isOpenNow: item.isOpenNow,
          isFeatured: item.isFeatured,
          verified: false,
          rating: item.rating,
          reviewCount: item.reviewCount,
          summary: item.summary,
          fullDescription: item.fullDescription,
          contactEmail: item.contactEmail,
          contactPhone: item.contactPhone,
          visualVariant: item.visualVariant,
          mapX: item.mapCoords.x,
          mapY: item.mapCoords.y,
          organizationId: item.organizationId ?? '',
          organizationName: item.organizationName ?? '',
          createdByUid: user.uid,
          upvotesCount: 0,
          downvotesCount: 0,
          approvalRate: 0,
          weightedScore: 0,
          ...(item.eventDate ? { eventDate: item.eventDate } : {}),
          ...(item.eventTime ? { eventTime: item.eventTime } : {}),
          ...(item.membersCount !== undefined ? { membersCount: item.membersCount } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, listingPath);
      }
    }

    const prevVote = userVotes[item.id];
    const baseline = STARTER_BASELINES[item.id] ?? { up: 0, down: 0 };
    const currentFsUp = Math.max(0, item.upvotesCount - baseline.up);
    const currentFsDown = Math.max(0, item.downvotesCount - baseline.down);

    let nextFsUp = currentFsUp;
    let nextFsDown = currentFsDown;

    if (prevVote === 1) nextFsUp = Math.max(0, nextFsUp - 1);
    if (prevVote === -1) nextFsDown = Math.max(0, nextFsDown - 1);

    const removingVote = prevVote === value;
    if (!removingVote) {
      if (value === 1) nextFsUp += 1;
      if (value === -1) nextFsDown += 1;
    }

    const totalUp = baseline.up + nextFsUp;
    const totalDown = baseline.down + nextFsDown;
    const nextMetrics = calculateApprovalMetrics(totalUp, totalDown);

    try {
      const batch = writeBatch(db);
      if (removingVote) {
        batch.delete(voteRef);
      } else {
        batch.set(voteRef, {
          uid: user.uid,
          value,
          updatedAt: serverTimestamp(),
        });
      }

      batch.update(listingRef, {
        upvotesCount: nextFsUp,
        downvotesCount: nextFsDown,
        approvalRate: nextMetrics.approvalRate,
        weightedScore: nextMetrics.weightedScore,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, listingPath);
    }
  };

  const createListing = async (
    listing: Omit<DirectoryItem, 'id' | 'approvalRate' | 'weightedScore' | 'upvotesCount' | 'downvotesCount'>
  ) => {
    if (!user) {
      openAuthModal('Inicia sesión con Google para publicar un nuevo espacio o evento.');
      return;
    }

    const newId = `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const path = `listings/${newId}`;

    try {
      await setDoc(doc(db, 'listings', newId), {
        title: listing.title,
        category: listing.category,
        categoryLabel: listing.categoryLabel,
        zone: listing.zone,
        address: listing.address,
        schedule: listing.schedule,
        isOpenNow: listing.isOpenNow,
        isFeatured: listing.isFeatured,
        verified: false,
        rating: listing.rating,
        reviewCount: listing.reviewCount,
        summary: listing.summary,
        fullDescription: listing.fullDescription,
        contactEmail: listing.contactEmail,
        contactPhone: listing.contactPhone,
        visualVariant: listing.visualVariant,
        mapX: listing.mapCoords.x,
        mapY: listing.mapCoords.y,
        organizationId: listing.organizationId ?? '',
        organizationName: listing.organizationName ?? '',
        createdByUid: user.uid,
        upvotesCount: 0,
        downvotesCount: 0,
        approvalRate: 0,
        weightedScore: 0,
        ...(listing.eventDate ? { eventDate: listing.eventDate } : {}),
        ...(listing.eventTime ? { eventTime: listing.eventTime } : {}),
        ...(listing.membersCount !== undefined ? { membersCount: listing.membersCount } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const toggleFeatured = async (item: DirectoryItem) => {
    if (!isPlatformAdmin || !item.isFromFirestore) return;
    const path = `listings/${item.id}`;
    try {
      await updateDoc(doc(db, 'listings', item.id), {
        isFeatured: !item.isFeatured,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const toggleVerified = async (item: DirectoryItem) => {
    if (!isPlatformAdmin || !item.isFromFirestore) return;
    const path = `listings/${item.id}`;
    try {
      await updateDoc(doc(db, 'listings', item.id), {
        verified: !item.verified,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteListing = async (item: DirectoryItem) => {
    if (!user || !item.isFromFirestore) return;
    const path = `listings/${item.id}`;
    try {
      await deleteDoc(doc(db, 'listings', item.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const createOrganization = async (input: {
    name: string;
    type: Organization['type'];
    description: string;
    zone: Organization['zone'];
  }): Promise<string> => {
    if (!user) {
      openAuthModal('Inicia sesión con Google para crear el perfil de tu organización.');
      return '';
    }

    const orgId = `org_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const orgRef = doc(db, 'organizations', orgId);
    const memberRef = doc(db, 'organizations', orgId, 'members', user.uid);
    const path = `organizations/${orgId}`;

    try {
      const batch = writeBatch(db);
      batch.set(orgRef, {
        name: input.name.trim(),
        type: input.type,
        description: input.description.trim(),
        zone: input.zone,
        ownerUid: user.uid,
        verified: false,
        membersCount: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(memberRef, {
        uid: user.uid,
        displayName: user.displayName || 'Dueño',
        photoURL: user.photoURL || '',
        role: 'dueno',
        joinedAt: serverTimestamp(),
      });
      await batch.commit();
      return orgId;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const updateOrganization = async (
    orgId: string,
    updates: Pick<Organization, 'name' | 'type' | 'description' | 'zone'>
  ) => {
    if (!user) return;
    const path = `organizations/${orgId}`;
    try {
      await updateDoc(doc(db, 'organizations', orgId), {
        name: updates.name.trim(),
        type: updates.type,
        description: updates.description.trim(),
        zone: updates.zone,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const joinOrganizationAsMember = async (org: Organization) => {
    if (!user) {
      openAuthModal('Inicia sesión con Google para unirte a esta organización.');
      return;
    }
    if (!org.isFromFirestore) return;

    const orgRef = doc(db, 'organizations', org.id);
    const memberRef = doc(db, 'organizations', org.id, 'members', user.uid);
    const path = `organizations/${org.id}/members/${user.uid}`;

    try {
      const batch = writeBatch(db);
      batch.set(memberRef, {
        uid: user.uid,
        displayName: user.displayName || 'Miembro UBICATEC',
        photoURL: user.photoURL || '',
        role: 'miembro',
        joinedAt: serverTimestamp(),
      });
      batch.update(orgRef, {
        membersCount: org.membersCount + 1,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const inviteOrgMember = async (
    org: Organization,
    email: string,
    role: Exclude<OrganizationRole, 'dueno'>
  ) => {
    if (!user || !org.isFromFirestore) return;
    const inviteId = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const path = `organizations/${org.id}/invites/${inviteId}`;

    try {
      await setDoc(doc(db, 'organizations', org.id, 'invites', inviteId), {
        orgId: org.id,
        orgName: org.name,
        email: email.trim().toLowerCase(),
        role,
        invitedByUid: user.uid,
        orgOwnerUid: org.ownerUid,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const acceptOrgInvite = async (invite: OrganizationInvite) => {
    if (!user) return;
    const memberRef = doc(db, 'organizations', invite.orgId, 'members', user.uid);
    const inviteRef = doc(db, 'organizations', invite.orgId, 'invites', invite.id);
    const orgRef = doc(db, 'organizations', invite.orgId);
    const targetOrg = organizations.find((o) => o.id === invite.orgId);
    const path = `organizations/${invite.orgId}/members/${user.uid}`;

    try {
      const batch = writeBatch(db);
      batch.set(memberRef, {
        uid: user.uid,
        displayName: user.displayName || 'Miembro UBICATEC',
        photoURL: user.photoURL || '',
        role: invite.role,
        inviteId: invite.id,
        joinedAt: serverTimestamp(),
      });
      if (targetOrg) {
        batch.update(orgRef, {
          membersCount: targetOrg.membersCount + 1,
          updatedAt: serverTimestamp(),
        });
      }
      batch.delete(inviteRef);
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const declineOrgInvite = async (invite: OrganizationInvite) => {
    if (!user) return;
    const path = `organizations/${invite.orgId}/invites/${invite.id}`;
    try {
      await deleteDoc(doc(db, 'organizations', invite.orgId, 'invites', invite.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const updateOrgMemberRole = async (
    orgId: string,
    memberUid: string,
    role: Exclude<OrganizationRole, 'dueno'>
  ) => {
    if (!user) return;
    const path = `organizations/${orgId}/members/${memberUid}`;
    try {
      await updateDoc(doc(db, 'organizations', orgId, 'members', memberUid), {
        role,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const removeOrgMember = async (org: Organization, memberUid: string) => {
    if (!user || !org.isFromFirestore) return;
    const path = `organizations/${org.id}/members/${memberUid}`;
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'organizations', org.id, 'members', memberUid));
      batch.update(doc(db, 'organizations', org.id), {
        membersCount: Math.max(1, org.membersCount - 1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const value: FirebaseContextValue = {
    user,
    authReady,
    isPlatformAdmin,
    authModalOpen,
    authPromptReason,
    openAuthModal,
    closeAuthModal,
    signInWithGoogle,
    signOutUser,
    items,
    organizations,
    userVotes,
    userMemberships,
    pendingInvites,
    savedIds,
    attendingIds,
    joinedIds,
    toggleSave,
    toggleAttend,
    toggleJoin,
    castVote,
    createListing,
    toggleFeatured,
    toggleVerified,
    deleteListing,
    createOrganization,
    updateOrganization,
    joinOrganizationAsMember,
    inviteOrgMember,
    acceptOrgInvite,
    declineOrgInvite,
    updateOrgMemberRole,
    removeOrgMember,
  };

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
};
