import { chooseLevel } from '../../shared/levels.js';
import React from 'react';
import { LEVELS, isComplete, streak, useProgress } from '../../shared/storage.ts';
import { lessons } from '../learn/lessons.ts';
import './home.css';

const destinations = [
  { number: '01', name: 'Learn', href: '#learn', eyebrow: 'A short course in seeing', specimen: 'Hg', detail: 'Anatomy, rhythm, hierarchy' },
  { number: '02', name: 'Practise', href: '#studio', eyebrow: 'Make a specimen of your own', specimen: 'A V', detail: 'Set, adjust, save, repeat' },
  { number: '03', name: 'Research', href: '#gallery', eyebrow: 'A wall of good decisions', specimen: '12:48', detail: 'Type in use, closely read' },
];

export default function Home() {
  const progress = useProgress();
  const [error, setError] = React.useState('');
  const completed = lessons.filter((lesson) => isComplete(progress.results[lesson.id])).length;
  const currentStreak = streak(progress);

  return (
    <section id="home" aria-labelledby="home-title">
      <div className="home-hero">
        <div className="home-headline">
          <p className="kicker">A practical guide to type · No. 001</p>
          <h1 id="home-title">Typography,<br />learned by<br />doing<span className="home-period">.</span></h1>
          <p className="home-deck">Look closer. Make a choice. See what changes.</p>
        </div>
        <div className="home-specimen" aria-label="Aa letterform specimen with baseline and x-height marks">
          <div className="home-specimen-label"><span>Type study</span><span>01 / {String(lessons.length).padStart(2, '0')}</span></div>
          <div className="home-aa" aria-hidden="true">Aa</div>
          <div className="home-measure" aria-hidden="true"><i /><i /></div>
          <div className="home-specimen-foot"><span>Lowercase / capitals</span><span>Baseline · x-height</span></div>
        </div>
      </div>

      <div className="home-prints" aria-label="Explore Love Typography">
        {destinations.map((item) => (
          <a className={`home-print home-print-${item.name.toLowerCase()}`} href={item.href} key={item.name}>
            <div className="home-print-top"><span>{item.number} / 03</span><span aria-hidden="true">↗</span></div>
            <div className="home-print-art" aria-hidden="true">
              {item.name === 'Learn' && <><span className="home-hg">Hg</span><span className="home-art-note">x-height<br />&nbsp;↗</span><span className="home-art-rule" /></>}
              {item.name === 'Research' && <><span className="home-number-stack">012<br />345<br />678</span><span className="home-contrast">oldstyle<br />/ lining</span></>}
              {item.name === 'Practise' && <><span className="home-av">AV</span><span className="home-caret home-caret-left">⌃</span><span className="home-caret home-caret-right">⌃</span><span className="home-track-rule" /></>}
            </div>
            <div className="home-print-caption"><span className="home-print-title">{item.name}</span><span>{item.eyebrow}</span></div>
            <p>{item.detail}</p>
          </a>
        ))}
      </div>

      <div className="home-practice-row">
        <div className="home-level">
          <div><p className="kicker">Choose your pace</p><p className="home-level-copy">Your level shapes the lessons you see.</p>{error && <p role="alert">{error}</p>}</div>
          <div className="home-level-switch" role="group" aria-label="Learning level">
            {LEVELS.map((level) => <button key={level} type="button" aria-pressed={progress.level === level} onClick={() => chooseLevel(level, setError)}>{level}</button>)}
          </div>
        </div>
        <a className="home-progress" href="#profile" aria-label={`Your archive: ${completed} lessons completed, ${currentStreak} day streak`}>
          <span className="kicker">Your practice / <span aria-hidden="true">↗</span></span>
          <span className="home-progress-numbers"><b>{String(completed).padStart(2, '0')}</b><em>of {lessons.length}<br />lessons done</em><b>{String(currentStreak).padStart(2, '0')}</b><em>day<br />streak</em></span>
          <span className="home-progress-foot">Open your archive <span aria-hidden="true">→</span></span>
        </a>
      </div>
    </section>
  );
}
