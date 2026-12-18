import { useRef, useState } from 'react';
import { AlertCircle, RotateCcw, Save } from 'lucide-react';
import Avatar from '../common/Avatar';
import Button from '../common/Button';
import Field from '../common/Field';
import AvatarColorPicker from './AvatarColorPicker';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../hooks/useToast';
import { STUDY_YEARS } from '../../utils/constants';
import { PROFILE_LIMITS, validateProfile } from '../../utils/validation';

const FIELD_ORDER = ['name', 'email', 'university', 'major', 'year', 'bio'];

function profileToForm(profile) {
  return {
    name: profile?.name ?? '',
    email: profile?.email ?? '',
    university: profile?.university ?? '',
    major: profile?.major ?? '',
    year: profile?.year ?? '',
    bio: profile?.bio ?? '',
    avatarColor: profile?.avatarColor ?? 'indigo',
  };
}

/**
 * "Personal information" form. Sends a PATCH /profile/1 through
 * AppDataContext.updateProfile and reports success / failure with toasts.
 */
export default function ProfileForm({ profile }) {
  const { updateProfile } = useAppData();
  const toast = useToast();

  const [values, setValues] = useState(() => profileToForm(profile));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const universityRef = useRef(null);
  const majorRef = useRef(null);
  const yearRef = useRef(null);
  const bioRef = useRef(null);
  const fieldRefs = {
    name: nameRef,
    email: emailRef,
    university: universityRef,
    major: majorRef,
    year: yearRef,
    bio: bioRef,
  };

  const savedValues = profileToForm(profile);
  const isDirty = JSON.stringify(values) !== JSON.stringify(savedValues);

  const handleChange = (field) => (event) => {
    const { value } = event.target;
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleReset = () => {
    setValues(savedValues);
    setErrors({});
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validateProfile(values);
    setErrors(nextErrors);
    setFormError('');

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      fieldRefs[firstInvalid].current?.focus();
      return;
    }

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      university: values.university.trim(),
      major: values.major.trim(),
      year: values.year,
      bio: values.bio.trim(),
      avatarColor: values.avatarColor,
    };

    setSubmitting(true);
    try {
      const updated = await updateProfile(payload);
      setValues(profileToForm(updated));
      toast.success('Your profile has been updated.');
    } catch (error) {
      setFormError(error?.message || 'Could not save your profile. Please try again.');
      toast.error(error?.message || 'Could not save your profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card" aria-labelledby="profile-form-title">
      <header className="card__header">
        <div>
          <h2 className="card__title" id="profile-form-title">
            Personal information
          </h2>
          <p className="card__subtitle">This is how you appear across Campus Flow.</p>
        </div>
        <Avatar name={values.name || profile.name} color={values.avatarColor} size="md" />
      </header>

      <form className="form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="form__alert" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <div className="form__row">
          <Field id="profile-name" label="Full name" error={errors.name} required>
            <input
              ref={nameRef}
              id="profile-name"
              name="name"
              className="input"
              type="text"
              value={values.name}
              onChange={handleChange('name')}
              placeholder="e.g. Omar Khaled"
              maxLength={PROFILE_LIMITS.name}
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'profile-name-error' : undefined}
            />
          </Field>

          <Field id="profile-email" label="Email address" error={errors.email} required>
            <input
              ref={emailRef}
              id="profile-email"
              name="email"
              className="input"
              type="email"
              value={values.email}
              onChange={handleChange('email')}
              placeholder="you@university.edu"
              maxLength={PROFILE_LIMITS.email}
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'profile-email-error' : undefined}
            />
          </Field>
        </div>

        <div className="form__row">
          <Field id="profile-university" label="University" error={errors.university}>
            <input
              ref={universityRef}
              id="profile-university"
              name="university"
              className="input"
              type="text"
              value={values.university}
              onChange={handleChange('university')}
              placeholder="e.g. Cairo University"
              maxLength={PROFILE_LIMITS.university}
              autoComplete="organization"
              aria-invalid={Boolean(errors.university)}
              aria-describedby={errors.university ? 'profile-university-error' : undefined}
            />
          </Field>

          <Field id="profile-major" label="Major" error={errors.major}>
            <input
              ref={majorRef}
              id="profile-major"
              name="major"
              className="input"
              type="text"
              value={values.major}
              onChange={handleChange('major')}
              placeholder="e.g. Computer Science"
              maxLength={PROFILE_LIMITS.major}
              autoComplete="off"
              aria-invalid={Boolean(errors.major)}
              aria-describedby={errors.major ? 'profile-major-error' : undefined}
            />
          </Field>
        </div>

        <Field id="profile-year" label="Academic year" error={errors.year}>
          <select
            ref={yearRef}
            id="profile-year"
            name="year"
            className="select"
            value={values.year}
            onChange={handleChange('year')}
          >
            <option value="">Not specified</option>
            {STUDY_YEARS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id="profile-bio"
          label="Bio"
          error={errors.bio}
          hint={`A short line about you. (${values.bio.length}/${PROFILE_LIMITS.bio})`}
        >
          <textarea
            ref={bioRef}
            id="profile-bio"
            name="bio"
            className="textarea"
            rows={3}
            value={values.bio}
            onChange={handleChange('bio')}
            placeholder="What are you studying, and what are you working towards?"
            maxLength={PROFILE_LIMITS.bio}
            aria-invalid={Boolean(errors.bio)}
            aria-describedby={errors.bio ? 'profile-bio-error' : 'profile-bio-hint'}
          />
        </Field>

        <div className="field">
          <span className="field__label" id="avatar-colour-label">
            Avatar colour
          </span>
          <AvatarColorPicker
            name={values.name || profile.name}
            value={values.avatarColor}
            onChange={(color) => setValues((previous) => ({ ...previous, avatarColor: color }))}
            disabled={submitting}
          />
        </div>

        <div className="form__actions">
          <Button
            variant="secondary"
            leftIcon={RotateCcw}
            onClick={handleReset}
            disabled={!isDirty || submitting}
          >
            Reset
          </Button>
          <Button type="submit" leftIcon={Save} loading={submitting} disabled={!isDirty}>
            Save changes
          </Button>
        </div>
      </form>
    </section>
  );
}
