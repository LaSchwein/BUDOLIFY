import ProfileModal from '@/components/profile/profile-modal';
import { ProfileModalOverlay } from '../components/profile/profile-modal-overlay';
import { useAppTheme } from '@/lib/theme';

export default function ProfileRoute() {
  useAppTheme();
  return (
    <ProfileModalOverlay>
      <ProfileModal />
    </ProfileModalOverlay>
  );
}
