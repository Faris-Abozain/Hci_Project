import { BookOpen, CalendarDays, CheckCircle2, GraduationCap, Mail, Target } from 'lucide-react';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import { formatDate } from '../../utils/dateHelpers';

/** Read-only summary card shown next to the profile form. */
export default function ProfileCard({ profile, stats }) {
  if (!profile) return null;

  return (
    <section className="card profile-card" aria-label="Profile summary">
      <div className="profile-card__cover" aria-hidden="true" />
      <div className="profile-card__head">
        <Avatar name={profile.name} color={profile.avatarColor} size="xl" className="profile-card__avatar" />
        <h2 className="profile-card__name">{profile.name}</h2>
        <p className="profile-card__email">
          <Mail size={14} aria-hidden="true" />
          {profile.email}
        </p>
        <div className="profile-card__badges">
          {profile.major && <Badge tone="violet">{profile.major}</Badge>}
          {profile.year && <Badge tone="slate">{profile.year}</Badge>}
        </div>
        {profile.bio && <p className="profile-card__bio">{profile.bio}</p>}
      </div>

      <dl className="profile-card__details">
        <div>
          <dt>
            <GraduationCap size={14} aria-hidden="true" />
            University
          </dt>
          <dd>{profile.university || 'Not set'}</dd>
        </div>
        <div>
          <dt>
            <CalendarDays size={14} aria-hidden="true" />
            Joined
          </dt>
          <dd>{profile.joinedAt ? formatDate(profile.joinedAt, { year: true }) : '—'}</dd>
        </div>
      </dl>

      <div className="profile-card__stats">
        <div className="profile-card__stat">
          <span className="profile-card__stat-icon profile-card__stat-icon--indigo" aria-hidden="true">
            <BookOpen size={16} />
          </span>
          <strong>{stats.totalCourses}</strong>
          <span>Courses</span>
        </div>
        <div className="profile-card__stat">
          <span className="profile-card__stat-icon profile-card__stat-icon--green" aria-hidden="true">
            <CheckCircle2 size={16} />
          </span>
          <strong>{stats.completed}</strong>
          <span>Completed</span>
        </div>
        <div className="profile-card__stat">
          <span className="profile-card__stat-icon profile-card__stat-icon--amber" aria-hidden="true">
            <Target size={16} />
          </span>
          <strong>{stats.completionRate}%</strong>
          <span>Progress</span>
        </div>
      </div>
    </section>
  );
}
