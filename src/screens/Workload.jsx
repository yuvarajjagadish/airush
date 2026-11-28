import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { WORKLOAD_STEPS } from '../data/workloadQuestions';
import { calculateWorkloadProfile, getWorkloadRecommendations, createSharePayload, decodeSharePayload } from '../engine/workloadScoring';
import { Cta, ease } from '../components/ui';

const STORAGE_KEY = 'airush-workload-draft';

function loadDraft() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return null; }
}

export default function Workload({ onFinishPersona }) {
  const initialHash = window.location.hash.startsWith('#workload=') ? window.location.hash.slice(10) : '';
  const shared = useMemo(() => initialHash ? decodeSharePayload(initialHash) : null, [initialHash]);
  const draft = shared ? null : loadDraft();
  const [step, setStep] = useState(draft?.step || 0);
  const [answers, setAnswers] = useState(draft?.answers || {});
  const [result, setResult] = useState(shared?.profile || null);
  const [reportName, setReportName] = useState(draft?.reportName || '');

  useEffect(() => {
    if (!result) localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, answers, reportName }));
  }, [step, answers, reportName, result]);

  const profile = useMemo(() => result || (answers.usage ? calculateWorkloadProfile(answers) : null), [result, answers]);
  const recommendations = useMemo(() => profile ? getWorkloadRecommendations(answers.usage ? answers : { usage: profile.usage }, profile) : null, [profile, answers]);
  const current = WORKLOAD_STEPS[step];

  const choose = (option) => {
    if (current.multiple) {
      setAnswers((old) => {
        const selected = old[current.key] || [];
        if (selected.includes(option.id)) return { ...old, [current.key]: selected.filter((id) => id !== option.id) };
        if (selected.length >= current.max) return old;
        return { ...old, [current.key]: [...selected, option.id] };
      });
    } else {
      setAnswers((old) => ({ ...old, [current.key]: option.id }));
    }
  };

  const isValid = () => current.multiple ? (answers[current.key] || []).length > 0 : Boolean(answers[current.key]);

  const next = () => {
    if (!isValid()) return;
    if (step === WORKLOAD_STEPS.length - 1) {
      const computed = calculateWorkloadProfile(answers);
      setResult(computed);
      localStorage.removeItem(STORAGE_KEY);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else setStep((value) => value + 1);
  };

  const back = () => setStep((value) => Math.max(0, value - 1));

  const restart = () => {
    setResult(null);
    setAnswers({});
    setStep(0);
    setReportName('');
    window.location.hash = '';
    localStorage.removeItem(STORAGE_KEY);
  };

  if (profile) return (
    <Report
      profile={profile}
      answers={answers.usage ? answers : shared?.answers}
      recommendations={recommendations}
      reportName={reportName}
      setReportName={setReportName}
      onRestart={restart}
      onFinishPersona={onFinishPersona}
    />
  );

  return (
    <div className="workload questionnaire">
      <div className="workload-topline">
        <span>AI Workload Intelligence</span>
        <b>{step + 1} / {WORKLOAD_STEPS.length}</b>
      </div>
      <div className="workload-progress" aria-label={`Step ${step + 1} of ${WORKLOAD_STEPS.length}`}>
        {WORKLOAD_STEPS.map((item, index) => <motion.i key={item.id} animate={{ scaleX: index <= step ? 1 : 0 }} />)}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={current.id} className="question" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.28, ease }}>
          <span className="workload-eyebrow">{current.eyebrow}</span>
          <h1>{current.title}</h1>
          <p>{current.hint}</p>
          <div className={`question-grid ${current.options.length <= 4 ? 'wide-options' : ''}`}>
            {current.options.map((option) => {
              const selected = current.multiple
                ? (answers[current.key] || []).includes(option.id)
                : answers[current.key] === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`question-option ${selected ? 'selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => choose(option)}
                >
                  <span className="qo-icon">{option.icon}</span>
                  <span>{option.label}</span>
                  <span className="qo-check">{selected ? '✓' : ''}</span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="question-actions">
        <button type="button" className="ghost" onClick={back} disabled={step === 0}>Back</button>
        <Cta onClick={next} variant={isValid() ? 'blue' : 'ember'} className="wide" disabled={!isValid()}>
          {step === WORKLOAD_STEPS.length - 1 ? 'Generate my report' : 'Continue'} →
        </Cta>
      </div>
    </div>
  );
}

function Report({ profile, answers, recommendations, reportName, setReportName, onRestart, onFinishPersona }) {
  const [component, setComponent] = useState('cpu');
  const payload = createSharePayload(profile, answers);
  const shareUrl = `${window.location.origin}${window.location.pathname}#workload=${payload}`;

  const components = {
    cpu: { icon: 'CPU', name: 'Central Processing Unit', text: 'Executes general application instructions, operating-system tasks and many software workloads.', benefits: ['Compilers and development tools', 'Everyday applications', 'Coordination between system components'], note: 'A strong multicore CPU helps responsive multitasking and sustained work.' },
    gpu: { icon: 'GPU', name: 'Graphics Processing Unit', text: 'Handles highly parallel graphics and compute work, including supported rendering and AI acceleration.', benefits: ['Video editing and effects', 'Gaming and 3D graphics', 'Compatible accelerated AI tools'], note: 'Graphics memory, drivers and application support determine real capability.' },
    npu: { icon: 'NPU', name: 'Neural Processing Unit', text: 'Specialised silicon accelerates supported AI workloads efficiently, especially smaller, recurring on-device tasks.', benefits: ['Supported background effects', 'Local transcription and summarisation', 'Some low-power AI features'], note: 'Not every AI task runs on an NPU. Execution depends on hardware, drivers, OS and app support.' },
  };
  const selected = components[component];

  return (
    <div className="workload report-screen">
      <div className="report-header">
        <div>
          <span className="workload-eyebrow">Personalised intelligence report</span>
          <h1>{reportName || 'Your'} <em>AI workload profile</em></h1>
        </div>
        <button type="button" className="print-button" onClick={() => window.print()}>Download / Print</button>
      </div>

      <section className="intelligence-grid">
        <motion.div className="score-panel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <span className="panel-label">Persona</span>
          <h2>{profile.persona}</h2>
          <p>{recommendations.explanation}</p>
          <label className="name-field">
            <span>Name (optional)</span>
            <input value={reportName} onChange={(event) => setReportName(event.target.value)} placeholder="Add a name" maxLength={40} />
          </label>
        </motion.div>
        <motion.div className="suitability-panel" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="suitability-ring" style={{ '--score': `${profile.suitability * 3.6}deg` }}>
            <div><b>{profile.suitability}</b><small>/100</small></div>
          </div>
          <span>AI PC suitability score</span>
          <small>Recommendation index, not a hardware benchmark</small>
        </motion.div>
      </section>

      <section className="profile-section">
        <div className="section-heading"><span>Workload profile</span><small>Derived from your answers</small></div>
        <div className="radar-grid">
          {[
            ['CPU', profile.cpu], ['GPU', profile.gpu], ['NPU', profile.npu],
            ['AI', profile.ai], ['Local', profile.local], ['Battery', profile.battery],
          ].map(([label, score]) => (
            <div className="profile-meter" key={label}>
              <div className="meter-label"><span>{label}</span><b>{score}</b></div>
              <div className="meter-track"><motion.i initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: 0.7, ease }} /></div>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-columns">
        <div>
          <div className="section-heading"><span>Recommended AI capabilities</span></div>
          <div className="capability-grid">
            {recommendations.capabilities.map((item, index) => (
              <motion.article key={item} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.07 }}>
                <span>{['✦', '⌁', '◉', '◎'][index % 4]}</span><b>{item}</b>
              </motion.article>
            ))}
          </div>
        </div>
        <div>
          <div className="section-heading"><span>Local vs cloud</span></div>
          <div className="local-cloud">
            <div><b>{profile.local}%</b><span>Local AI suitability</span><i><em style={{ width: `${profile.local}%` }} /></i></div>
            <div><b>{100 - profile.local}%</b><span>Cloud flexibility</span><i><em style={{ width: `${100 - profile.local}%` }} /></i></div>
            <p>{profile.local >= 70 ? 'Prioritise supported on-device features for privacy and offline use.' : 'A balanced setup can use the cloud for heavier tasks and local AI for recurring low-latency features.'}</p>
          </div>
        </div>
      </section>

      <section className="component-explorer">
        <div className="section-heading"><span>CPU vs GPU vs NPU</span><small>Interactive hardware guide</small></div>
        <div className="component-tabs" role="tablist">
          {Object.entries(components).map(([id, item]) => (
            <button key={id} type="button" role="tab" aria-selected={component === id} className={component === id ? 'active' : ''} onClick={() => setComponent(id)}>
              <span>{item.icon}</span>{id.toUpperCase()}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={component} className="component-detail" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <div><span className={`chip-art ${component}`}>{selected.icon}</span></div>
            <div><small>For your {profile.persona}</small><h3>{selected.name}</h3><p>{selected.text}</p></div>
            <ul>{selected.benefits.map((item) => <li key={item}>{item}</li>)}</ul>
            <p className="component-note">{selected.note}</p>
          </motion.div>
        </AnimatePresence>
      </section>

      <section className="hardware-section">
        <div className="section-heading"><span>Hardware priorities</span><small>Practical targets, not brand claims</small></div>
        <div className="hardware-grid">
          {recommendations.hardware.map(([title, text]) => (
            <article key={title}><span>＋</span><div><b>{title}</b><p>{text}</p></div></article>
          ))}
        </div>
      </section>

      <section className="share-ticket">
        <div><span className="workload-eyebrow">Share this profile</span><h3>AI Workload Report</h3><p>QR contains a compact, shareable copy of your answers—no name or personal text.</p></div>
        <div className="qr-wrap"><QRCodeSVG value={shareUrl} size={128} bgColor="#FFF4EC" fgColor="#140602" level="M" /><small>Scan to reopen</small></div>
      </section>

      <div className="report-actions">
        <button type="button" className="ghost" onClick={onRestart}>Start over</button>
        {onFinishPersona && <Cta onClick={() => onFinishPersona({
          id: 'workload',
          emoji: '✦',
          label: profile.persona,
          color: '#00C7FD',
          why: recommendations.explanation,
          rec: {
            title: 'Personalised AI PC profile',
            chip: `Suitability ${profile.suitability}/100`,
            points: recommendations.hardware.slice(0, 3).map(([title, text]) => ['＋', `${title} — ${text}`]),
          },
        })} variant="blue">Add to AI Rush results</Cta>}
      </div>
    </div>
  );
}
