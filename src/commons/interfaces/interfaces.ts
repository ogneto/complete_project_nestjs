export interface UserSafe {
  user_id: string;
  username: string;
  user_email: string;
}

export interface UserSafeCreated {
  username: string;
  user_email: string;
  message: string;
}

export interface UserSafeUpdated {
  username: string;
  user_email: string;
  user_id: string;
  message: string;
}

export interface UserDeleted {
  message: string;
  user_id: string;
}
