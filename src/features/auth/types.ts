export type UserProfile = {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  image?: string;
};

export type AuthSession = {
  profile: UserProfile;
  accessToken: string;
  refreshToken: string;
};
