// ---------------------------------------------------------------------------
// Profile API service – JSON Server exposes the `profile` collection with a
// single record (id = 1).
//   GET   /profile/1   read
//   PATCH /profile/1   update basic info / preferences (theme, avatar colour)
// If the record is missing (404) it is recreated from DEFAULT_PROFILE.
// ---------------------------------------------------------------------------

import api from './api';
import { DEFAULT_PROFILE } from '../utils/constants';

export const PROFILE_ID = 1;

export async function getProfile() {
  try {
    const { data } = await api.get(`/profile/${PROFILE_ID}`);
    return data;
  } catch (error) {
    if (error?.status === 404) {
      const { data } = await api.post('/profile', { ...DEFAULT_PROFILE, id: PROFILE_ID });
      return data;
    }
    throw error;
  }
}

export async function updateProfile(payload) {
  const { data } = await api.patch(`/profile/${PROFILE_ID}`, payload);
  return data;
}
