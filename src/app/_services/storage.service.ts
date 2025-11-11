import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

const USER_KEY = 'auth-user';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  constructor(private supabaseService: SupabaseService) {
    // Listen to auth state changes and update session storage
    this.supabaseService.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const user = {
          id: session.user.id,
          email: session.user.email,
          username: session.user.user_metadata?.['username'] || session.user.email,
          roles: session.user.user_metadata?.['roles'] || ['ROLE_USER'],
          accessToken: session.access_token
        };
        window.sessionStorage.setItem(USER_KEY, JSON.stringify(user));
      } else if (event === 'SIGNED_OUT') {
        window.sessionStorage.removeItem(USER_KEY);
      }
    });
  }

  clean(): void {
    window.sessionStorage.clear();
  }

  public saveUser(user: any): void {
    window.sessionStorage.removeItem(USER_KEY);
    window.sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  public getUser(): any {
    const user = window.sessionStorage.getItem(USER_KEY);
    if (user) {
      return JSON.parse(user);
    }

    return {};
  }

  public async isLoggedIn(): Promise<boolean> {
    // Check Supabase session first
    const { data: { session } } = await this.supabaseService.auth.getSession();
    if (session) {
      return true;
    }

    // Fallback to session storage
    const user = window.sessionStorage.getItem(USER_KEY);
    return !!user;
  }

  public isLoggedInSync(): boolean {
    const user = window.sessionStorage.getItem(USER_KEY);
    return !!user;
  }
}
