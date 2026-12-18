export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthSession {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    store: string;
    avatarUrl?: string;
  };
}

export interface FeatureHighlight {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  tag?: string;
}
