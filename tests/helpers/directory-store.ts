/**
 * A stand-in for the host's model-directory store, shared by the composer-control
 * specs.
 *
 * DSH 0.3.0 widened two contracts the fixtures used to fake with a cast:
 * `SnapshotStore` gained `update`/`set`, and `ModelDirectoryState` gained the
 * required `pending` selection. The composer control reads through
 * `getSnapshot`/`subscribe` alone, so the extra members exist to make the
 * stand-in assignable to the real contract rather than cast past it — a fixture
 * that silently stops matching the host type is how #92-class drift gets in.
 *
 * @module dsh-workbuddy-connect/tests/helpers/directory-store
 */

import type { WorkBuddyProbeControlProps } from '../../src/client/WorkBuddyProbeControl.tsx'

/** The store face the composer control receives. */
export type DirectoryStore = WorkBuddyProbeControlProps['directory']

/** One directory snapshot, as the host's store hands it out. */
export type DirectoryState = ReturnType<DirectoryStore['getSnapshot']>

/** A snapshot plus the handles a spec needs to drive it. */
export interface DirectoryStub {
  /** Pass this as the control's `directory` prop. */
  store: DirectoryStore
  /**
   * The live subscriber set. Exposed rather than counted so a spec can clear it
   * between cases or fire a reconcile on demand, exactly as it did with its own
   * `Set` before this fixture existed.
   */
  subscribers: Set<() => void>
  /** Land a new snapshot and notify subscribers, the way the host's sync does. */
  set(next: DirectoryState): void
}

/**
 * Build a directory stand-in over an initial snapshot.
 *
 * @param initial - snapshot `getSnapshot()` returns until the next `set`.
 * @returns the store, its subscriber set, and a `set` that replaces and notifies.
 */
export function directoryStub(initial: DirectoryState): DirectoryStub {
  let state = initial
  const subscribers = new Set<() => void>()
  const notify = (): void => {
    for (const subscriber of [...subscribers]) subscriber()
  }
  return {
    store: {
      getSnapshot: () => state,
      subscribe: (listener) => {
        subscribers.add(listener)
        return () => { subscribers.delete(listener) }
      },
      // The control never mutates through these; they mirror the host's
      // replace-then-notify behaviour so the stand-in stays honest.
      update: (mutator) => {
        const draft = { ...state }
        mutator(draft)
        state = draft
        notify()
      },
      set: (next) => {
        state = next
        notify()
      },
    },
    set: (next) => {
      state = next
      notify()
    },
    subscribers,
  }
}

/**
 * A snapshot with the selection filled in and nothing else in flight — the
 * shape a ready directory settles on.
 *
 * @param provider - provider id the session has selected.
 * @param model - model id within that provider.
 * @returns a complete {@link DirectoryState}.
 */
export function readyDirectory(provider: string, model: string): DirectoryState {
  return {
    current: { provider, model },
    status: 'ready',
    groups: [],
    failures: [],
    error: null,
    pending: null,
    routable: true,
  }
}

/**
 * The snapshot a session's directory holds before its projection lands: a
 * `null` selection (never `undefined`) with `routable` still unresolved. This is
 * the state #125 / #132 turned into a crash, so specs that pin the not-ready
 * path need it spelled out rather than improvised.
 *
 * @returns a complete {@link DirectoryState} describing a not-yet-resolved session.
 */
export function notReadyDirectory(): DirectoryState {
  return {
    current: null,
    status: 'loading',
    groups: [],
    failures: [],
    error: null,
    pending: null,
    routable: null,
  }
}