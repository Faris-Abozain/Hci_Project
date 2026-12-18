import { useState } from 'react';
import { Info, MonitorSmartphone } from 'lucide-react';
import Badge from '../components/common/Badge';
import ErrorState from '../components/common/ErrorState';
import PageHeader from '../components/common/PageHeader';
import Skeleton from '../components/common/Skeleton';
import ProfileCard from '../components/profile/ProfileCard';
import ProfileForm from '../components/profile/ProfileForm';
import ThemeSelector from '../components/profile/ThemeSelector';
import { useAppData } from '../hooks/useAppData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useTheme } from '../hooks/useTheme';
import { useToast } from '../hooks/useToast';

function ProfileSkeleton() {
  return (
    <div className="profile-grid" aria-busy="true" aria-label="Loading profile">
      <div className="card card--skeleton" aria-hidden="true">
        <Skeleton width={96} height={96} radius={999} />
        <Skeleton width="60%" height={22} />
        <Skeleton width="80%" height={14} />
        <Skeleton width="100%" height={14} />
        <Skeleton width="100%" height={64} radius={12} />
      </div>
      <div className="card card--skeleton" aria-hidden="true">
        <Skeleton width="40%" height={20} />
        <Skeleton width="60%" height={12} />
        <div className="form__row">
          <Skeleton width="100%" height={44} radius={10} />
          <Skeleton width="100%" height={44} radius={10} />
        </div>
        <div className="form__row">
          <Skeleton width="100%" height={44} radius={10} />
          <Skeleton width="100%" height={44} radius={10} />
        </div>
        <Skeleton width="100%" height={44} radius={10} />
        <Skeleton width="100%" height={90} radius={10} />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  useDocumentTitle('Profile & Settings');
  const { profile, stats, loading, error, refresh, updateProfile } = useAppData();
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const [themeBusy, setThemeBusy] = useState(false);

  /**
   * Applies the theme instantly (ThemeContext → <html data-theme> + localStorage)
   * and also stores the preference on the API profile with PATCH /profile/1.
   */
  const handleThemeChange = async (nextTheme) => {
    if (nextTheme === theme || themeBusy) return;
    setTheme(nextTheme);
    setThemeBusy(true);
    try {
      await updateProfile({ theme: nextTheme });
      toast.success(nextTheme === 'dark' ? 'Dark mode enabled.' : 'Light mode enabled.');
    } catch {
      toast.error('Theme applied on this device, but it could not be saved to your profile.');
    } finally {
      setThemeBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Profile & Settings"
        subtitle="Manage your personal information and how Campus Flow looks."
      />

      {loading ? (
        <ProfileSkeleton />
      ) : error ? (
        <ErrorState
          title="We couldn’t load your profile"
          message={error}
          onRetry={refresh}
          retrying={loading}
        />
      ) : !profile ? (
        <ErrorState
          title="Profile not available"
          message="Your profile record is missing from the API. Try reloading the data."
          onRetry={refresh}
          retrying={loading}
        />
      ) : (
        <div className="profile-grid">
          <div className="profile-grid__side">
            <ProfileCard profile={profile} stats={stats} />
          </div>

          <div className="profile-grid__main">
            <ProfileForm key={profile.id} profile={profile} />

            <section className="card" aria-labelledby="appearance-title">
              <header className="card__header">
                <div>
                  <h2 className="card__title" id="appearance-title">
                    Appearance
                  </h2>
                  <p className="card__subtitle">Choose how Campus Flow looks on this device.</p>
                </div>
                <Badge tone="violet" icon={MonitorSmartphone}>
                  {theme === 'dark' ? 'Dark' : 'Light'} active
                </Badge>
              </header>

              <ThemeSelector value={theme} onChange={handleThemeChange} busy={themeBusy} />

              <p className="theme-note">
                <Info size={14} aria-hidden="true" />
                Your theme is applied instantly, saved in this browser and stored on your profile
                (<code>PATCH /profile/1</code>).
              </p>
            </section>
          </div>
        </div>
      )}
    </>
  );
}
