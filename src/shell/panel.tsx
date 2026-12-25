import { Command } from 'cmdk';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { codeOf, FIELDS, type Project } from '../lib/project-shape';
import { rank } from '../lib/search';
import CSS from './panel.css?inline';
import type { Ask } from './shell';

let asked: ((a: Ask) => void) | undefined;
let projects: Promise<Project[]> | undefined;
const all = () => {
  projects ??= fetch('/projects.json').then((r) => {
    if (!r.ok) throw new Error(`projects.json answered ${r.status}`);
    return r.json();
  });
  projects.catch(() => { projects = undefined; });
  return projects;
};
const here = location.pathname.split('/')[1];
const go = (href: string) => { location.href = href; };
const Shape = ({ project }: { project: Project }) => <span className={`shape on-${project.ground}`}><svg viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: project.glyph }} /></span>;

function Search({ list, notes }: { list: Project[]; notes: (id: string) => void }) {
  const [copied, setCopied] = useState(false);
  const results = useRef<HTMLDivElement>(null);
  const now = list.find((p) => p.id === here);
  return (
    <Command label="Search projects" loop filter={rank} className="search">
      <Command.Input autoFocus placeholder="Try recalls, SQL or fintech" aria-label="Search projects" onValueChange={() => requestAnimationFrame(() => results.current?.scrollTo(0, 0))} />
      <Command.List ref={results}>
        <Command.Empty>Nothing matches. Try a field, a tool or a word from the question.</Command.Empty>
        {now && (
          <Command.Group heading="This page">
            <Command.Item onSelect={() => notes(now.id)}>Read the notes on {now.name}</Command.Item>
            <Command.Item onSelect={() => go(codeOf(now.id))}>See its code</Command.Item>
            <Command.Item onSelect={() => navigator.clipboard.writeText(location.href).then(() => setCopied(true), () => {})}>{copied ? 'Link copied' : 'Copy a link to it'}</Command.Item>
          </Command.Group>
        )}
        <Command.Group heading="Projects">
          {list.map((p) => (
            <Command.Item key={p.id} value={p.name} keywords={[p.question, p.answer, p.notes.stack, p.notes.problem, ...p.fields.map((f) => FIELDS[f])]} onSelect={() => go(`/${p.id}/`)}>
              <Shape project={p} />
              <span><b>{p.question}</b><small>{p.name}</small></span>
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Go to">
          <Command.Item onSelect={() => go('/')}>Home</Command.Item>
          <Command.Item onSelect={() => go('/all/')}>All forty-three projects</Command.Item>
          <Command.Item onSelect={() => go('/system/')}>Design system</Command.Item>
          <Command.Item onSelect={() => go('/memo/')}>Four Tries decision memo</Command.Item>
          <Command.Item onSelect={() => go('https://github.com/rbbtz')}>GitHub</Command.Item>
        </Command.Group>
      </Command.List>
      <p className="keys" aria-hidden="true"><span>↑ ↓ to move</span><span>Enter to open</span><span>Esc to close</span></p>
    </Command>
  );
}

const Row = ({ title, children }: { title: string; children: ReactNode }) => <div><dt>{title}</dt><dd>{children}</dd></div>;
function Notes({ project: p }: { project: Project }) {
  return (
    <article className={`notes on-${p.ground}`}>
      <header><Shape project={p} /><p>{p.name}</p><h2>{p.question}</h2></header>
      <dl>
        <Row title="The problem">{p.notes.problem}</Row>
        <Row title="The call I made">{p.notes.choice}</Row>
        <Row title="Known limits">{p.notes.limit}</Row>
        <Row title="What I would measure">{p.notes.measure}</Row>
        <Row title="Built with">{p.notes.stack}</Row>
      </dl>
      <p className="acts">{p.id !== here && <a href={`/${p.id}/`}>Open it</a>}<a href={codeOf(p.id)}>See the code</a></p>
    </article>
  );
}

function Panel() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [want, setWant] = useState<Ask | null>(null);
  const [list, setList] = useState<Project[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    asked = (a) => {
      setFailed(false);
      setWant(a);
      all().then(setList, () => setFailed(true));
    };
    return () => { asked = undefined; };
  }, []);
  useEffect(() => {
    if (!want || dialog.current?.open) return;
    dialog.current?.showModal();
    // Opening a dialog moves focus to its first button. On a second visit the search box is already there, so give it back.
    dialog.current?.querySelector('input')?.focus();
  }, [want]);
  const project = want?.view === 'notes' ? list?.find((p) => p.id === want.id) : undefined;
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a dialog, this adds a click outside it
    <dialog ref={dialog} className={want?.view} aria-label={want?.view === 'notes' ? `Notes on ${project?.name ?? 'this project'}` : 'Search'} onClose={() => setWant(null)} onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div className="sheet">
        <button type="button" className="close" onClick={() => dialog.current?.close()}>Close</button>
        {failed ? <p className="fail">The project list did not load. Check your connection and try again.</p> : !list ? <p className="fail">Loading…</p> : want?.view === 'search' ? <Search list={list} notes={(id) => setWant({ view: 'notes', id })} /> : project ? <Notes project={project} /> : null}
      </div>
    </dialog>
  );
}

const host = document.createElement('div');
host.id = 'portfolio-panel';
const shadow = host.attachShadow({ mode: 'open' });
const style = document.createElement('style');
style.textContent = CSS;
const mount = document.createElement('div');
shadow.append(style, mount);
document.body.append(host);
flushSync(() => createRoot(mount).render(<Panel />));

/** Opens the search box or the notes on one project. */
export function open(a: Ask) {
  if (asked) asked(a);
  else setTimeout(() => asked?.(a), 30);
}
