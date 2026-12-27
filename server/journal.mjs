// What happened in the sessions, so the page can say what changed while nobody was looking.
export function createJournal(limit = 200) {
  const events = [], seen = new Map();
  return {
    observe(list, now = Date.now()) {
      for (const t of list) {
        const before = seen.get(t.id);
        seen.set(t.id, { status: t.status, exited: t.exited, since: t.since });
        if (!before || !t.projectId) continue;
        const kind = t.exited && !before.exited ? 'closed'
          : t.status === 'waiting' && before.status !== 'waiting' ? 'needs'
          : t.status === 'idle' && before.status === 'working' && now - before.since > 20_000 ? 'done' : null;
        if (kind) events.push({ t: now, id: t.id, name: t.name, project: t.projectId, kind });
      }
      events.splice(0, events.length - limit);
    },
    since: t => events.filter(e => e.t > t),
  };
}
