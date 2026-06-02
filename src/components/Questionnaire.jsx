import { useState, useRef, useEffect } from 'react';
import './Questionnaire.css';

const STEPS = [
  {
    id: 'age',
    type: 'text',
    question: 'How old are you?',
  },
  {
    id: 'income',
    type: 'choice',
    question: 'What is your annual household income?',
    options: [
      { value: 'under-50k', label: 'Under $50k' },
      { value: '50k-100k', label: '$50k – $100k' },
      { value: '100k-250k', label: '$100k – $250k' },
      { value: '250k-plus', label: '$250k+' },
    ],
  },
  {
    id: 'employment',
    type: 'choice',
    question: 'Which best describes you?',
    options: [
      { value: 'business-owner', label: 'Business Owner' },
      { value: 'self-employed', label: 'Self-Employed' },
      { value: 'w2-employee', label: 'W-2 Employee' },
      { value: 'retired', label: 'Retired' },
    ],
  },
  {
    id: 'concern',
    type: 'choice',
    question: 'What is your biggest retirement concern?',
    options: [
      { value: 'taxes', label: 'Taxes' },
      { value: 'market-volatility', label: 'Market volatility' },
      { value: 'leave-money', label: 'Leaving money for family' },
      { value: 'building-savings', label: 'Building savings' },
      { value: 'protecting-family', label: 'Protecting family' },
    ],
  },
  {
    id: 'life-insurance',
    type: 'choice',
    question: 'Do you have life insurance?',
    options: [
      { value: 'yes', label: 'Yes, I do' },
      { value: 'no', label: 'Not yet' },
    ],
  },
  {
    id: 'contact',
    type: 'form',
    question: 'Where should we send your plan?',
  },
];

export default function Questionnaire() {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState('forward');
  const [animKey, setAnimKey] = useState(0);
  const [answers, setAnswers] = useState({});
  const [age, setAge] = useState('');
  const [ageError, setAgeError] = useState('');
  const [flashedOption, setFlashedOption] = useState(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const inputRef = useRef(null);
  const total = STEPS.length;

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [step, animKey]);

  const advance = (dir) => {
    setDirection(dir);
    setAnimKey((k) => k + 1);
    if (dir === 'forward') {
      setStep((s) => Math.min(s + 1, total - 1));
    } else {
      setStep((s) => Math.max(s - 1, 0));
    }
  };

  const handleAgeNext = () => {
    const val = age.trim();
    const num = parseInt(val, 10);
    if (!val || isNaN(num) || num < 18 || num > 100) {
      setAgeError('Please enter an age between 18 and 100.');
      return;
    }
    setAnswers((a) => ({ ...a, age: val }));
    setAgeError('');
    advance('forward');
  };

  const handleChoice = (stepId, value) => {
    setFlashedOption(value);
    setAnswers((a) => ({ ...a, [stepId]: value }));
    setTimeout(() => {
      setFlashedOption(null);
      advance('forward');
    }, 260);
  };

  const handleBack = () => {
    setFlashedOption(null);
    setAgeError('');
    advance('backward');
  };

  const updateForm = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((e) => ({ ...e, [field]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!form.firstName.trim()) errors.firstName = 'Required';
    if (!form.lastName.trim()) errors.lastName = 'Required';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = 'Enter a valid email address';
    }
    if (form.phone.replace(/\D/g, '').length < 10) {
      errors.phone = 'Enter a valid phone number';
    }
    return errors;
  };

  const handleSubmit = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('https://formspree.io/f/mpqnazde', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          age: answers.age,
          income: answers.income,
          employment: answers.employment,
          concern: answers.concern,
          'life-insurance': answers['life-insurance'],
          ...form,
        }),
      });
      if (!res.ok) throw new Error('submission failed');
      setSubmitted(true);
    } catch {
      setSubmitError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="q-card q-thankyou" role="status" aria-live="polite">
        <div className="q-check" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="15" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M9 16l4.5 4.5L23 11"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2 className="q-ty-heading">You're all set, {form.firstName}.</h2>
        <p className="q-ty-body">
          A licensed advisor will reach out within one business day with a retirement plan built around your situation.
        </p>
        <p className="q-ty-detail">
          We'll be in touch at <strong>{form.email}</strong>
        </p>
      </div>
    );
  }

  const currentStep = STEPS[step];

  return (
    <div className="q-card">
      <div
        className="q-progress"
        role="progressbar"
        aria-valuenow={step + 1}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label={`Step ${step + 1} of ${total}`}
      >
        <span className="q-step-label">Step {step + 1} of {total}</span>
        <div className="q-track">
          <div className="q-fill" style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
      </div>

      <div key={animKey} className={`q-step q-step-${direction}`}>
        {currentStep.type === 'text' && (
          <TextStep
            step={currentStep}
            value={age}
            onChange={setAge}
            onClearError={() => setAgeError('')}
            error={ageError}
            onNext={handleAgeNext}
            inputRef={inputRef}
          />
        )}
        {currentStep.type === 'choice' && (
          <ChoiceStep
            step={currentStep}
            flashed={flashedOption}
            savedAnswer={answers[currentStep.id]}
            onSelect={(val) => handleChoice(currentStep.id, val)}
          />
        )}
        {currentStep.type === 'form' && (
          <FormStep
            step={currentStep}
            form={form}
            errors={formErrors}
            onChange={updateForm}
            onSubmit={handleSubmit}
            submitting={submitting}
            submitError={submitError}
            inputRef={inputRef}
          />
        )}
      </div>

      {step > 0 && !submitting && (
        <button className="q-back" onClick={handleBack} aria-label="Go back to previous step">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
            <path
              d="M9 12L5 7.5 9 3"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back
        </button>
      )}
    </div>
  );
}

function TextStep({ step, value, onChange, onClearError, error, onNext, inputRef }) {
  return (
    <div className="q-body">
      <h2 className="q-question">{step.question}</h2>
      <div className="q-field">
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          className={`q-input${error ? ' q-input-err' : ''}`}
          value={value}
          placeholder="e.g. 47"
          onChange={(e) => { onChange(e.target.value); onClearError(); }}
          onKeyDown={(e) => e.key === 'Enter' && onNext()}
          aria-describedby={error ? 'age-err' : undefined}
          aria-invalid={error ? 'true' : undefined}
        />
        {error && (
          <p id="age-err" className="q-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <button className="q-btn" onClick={onNext}>
        Continue
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
          <path d="M6 3l4 4.5L6 12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}

function ChoiceStep({ step, flashed, savedAnswer, onSelect }) {
  return (
    <div className="q-body">
      <h2 className="q-question">{step.question}</h2>
      <div className="q-choices" role="group" aria-label={step.question}>
        {step.options.map((opt) => {
          const isFlashed = flashed === opt.value;
          const isSaved = flashed === null && savedAnswer === opt.value;
          return (
            <button
              key={opt.value}
              className={`q-choice${isFlashed ? ' q-choice-flash' : ''}${isSaved ? ' q-choice-saved' : ''}`}
              onClick={() => onSelect(opt.value)}
              disabled={flashed !== null}
              aria-pressed={isFlashed || isSaved}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FormStep({ step, form, errors, onChange, onSubmit, submitting, submitError, inputRef }) {
  return (
    <div className="q-body">
      <h2 className="q-question">{step.question}</h2>
      <div className="q-form-grid">
        <label className="q-label">
          <span>First name</span>
          <input
            ref={inputRef}
            type="text"
            autoComplete="given-name"
            className={`q-input${errors.firstName ? ' q-input-err' : ''}`}
            value={form.firstName}
            onChange={(e) => onChange('firstName', e.target.value)}
            aria-describedby={errors.firstName ? 'err-fn' : undefined}
            aria-invalid={errors.firstName ? 'true' : undefined}
          />
          {errors.firstName && (
            <span id="err-fn" className="q-error" role="alert">{errors.firstName}</span>
          )}
        </label>

        <label className="q-label">
          <span>Last name</span>
          <input
            type="text"
            autoComplete="family-name"
            className={`q-input${errors.lastName ? ' q-input-err' : ''}`}
            value={form.lastName}
            onChange={(e) => onChange('lastName', e.target.value)}
            aria-describedby={errors.lastName ? 'err-ln' : undefined}
            aria-invalid={errors.lastName ? 'true' : undefined}
          />
          {errors.lastName && (
            <span id="err-ln" className="q-error" role="alert">{errors.lastName}</span>
          )}
        </label>

        <label className="q-label q-label-full">
          <span>Email</span>
          <input
            type="email"
            autoComplete="email"
            inputMode="email"
            className={`q-input${errors.email ? ' q-input-err' : ''}`}
            value={form.email}
            onChange={(e) => onChange('email', e.target.value)}
            aria-describedby={errors.email ? 'err-em' : undefined}
            aria-invalid={errors.email ? 'true' : undefined}
          />
          {errors.email && (
            <span id="err-em" className="q-error" role="alert">{errors.email}</span>
          )}
        </label>

        <label className="q-label q-label-full">
          <span>Phone</span>
          <input
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            className={`q-input${errors.phone ? ' q-input-err' : ''}`}
            value={form.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            aria-describedby={errors.phone ? 'err-ph' : undefined}
            aria-invalid={errors.phone ? 'true' : undefined}
          />
          {errors.phone && (
            <span id="err-ph" className="q-error" role="alert">{errors.phone}</span>
          )}
        </label>
      </div>

      <button
        className="q-btn q-btn-full"
        onClick={onSubmit}
        disabled={submitting}
        aria-busy={submitting}
      >
        {submitting ? (
          <>
            <span className="q-spinner" aria-hidden="true" />
            Sending...
          </>
        ) : (
          <>
            Get my free plan
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
              <path d="M6 3l4 4.5L6 12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </>
        )}
      </button>

      {submitError && (
        <p className="q-error" role="alert">{submitError}</p>
      )}
      <p className="q-disclaimer">
        By submitting, you agree to be contacted by a licensed advisor. No purchase necessary.
      </p>
    </div>
  );
}
