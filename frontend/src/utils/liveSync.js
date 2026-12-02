/**
 * What the admin changes shows up in every open tab, at once (2026-09-30:
 * "whatever thing I am turning off in the admin, that thing should reflect to
 * the presenter also… offline also… without any glitches").
 *
 * Two routes, because a presenter may be a tab in the same browser or a laptop
 * across the room on the same Wi-Fi, and neither needs the internet:
 *
 *   - **Another tab in this browser** hears it immediately: every change the
 *     API makes is announced on a BroadcastChannel (services/api.js).
 *   - **Anything else** asks the server every few seconds for one number,
 *     `/api/orgs/:orgId/sections/version`, which moves whenever a section is
 *     written. Only when it moves is the deck itself fetched again.
 *
 * The listener refreshes the pane and the running order in place. The slide
 * on screen is left alone unless it is the thing that was taken away, so a
 * presenter mid-film is never interrupted by somebody tidying the pane.
 */
import { authed } from './tabSession.js';

const CHANNEL = 'ngi-deck';
const POLL_MS = 3000;
let channel = null;
try { channel = new BroadcastChannel(CHANNEL); } catch { /* very old browser: polling still works */ }

/** Called after any successful write to the API. */
export function announceChange() {
  try { channel?.postMessage({ type: 'changed', at: Date.now() }); } catch { /* ignore */ }
}

let running = null;

/**
 * Starts listening for changes to `orgId`'s deck. Calling it again for the
 * same organization does nothing; for another one, it switches.
 * @param {string} orgId
 * @param {() => Promise<void>|void} onChange
 */
export function startLiveSync(orgId, onChange) {
  if (running?.orgId === orgId) { running.onChange = onChange; return; }
  running?.stop();

  const me = { orgId, onChange, version: null, busy: false, timer: 0, queued: false };

  const fire = async () => {
    if (me.busy) { me.queued = true; return; }
    me.busy = true;
    try { await me.onChange(); } catch { /* the next change will try again */ }
    me.busy = false;
    if (me.queued) { me.queued = false; fire(); }
  };

  const poll = async () => {
    try {
      const res = await fetch(`/api/orgs/${encodeURIComponent(orgId)}/sections/version`, authed({ cache: 'no-store' }));
      if (res.ok) {
        const { version } = await res.json();
        if (me.version !== null && version !== me.version) fire();
        me.version = version;
      }
    } catch { /* server restarting: try again next time */ }
    me.timer = setTimeout(poll, document.hidden ? POLL_MS * 3 : POLL_MS);
  };

  const onMessage = (e) => { if (e?.data?.type === 'changed') fire(); };
  channel?.addEventListener('message', onMessage);
  poll();

  me.stop = () => { clearTimeout(me.timer); channel?.removeEventListener('message', onMessage); };
  running = me;
}
