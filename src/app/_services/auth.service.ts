import { Injectable } from '@angular/core';
import { from, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private supabaseService: SupabaseService) {}

  login(username: string, password: string): Observable<any> {
    // Supabase uses email for authentication, so we'll use username as email
    // or you can modify to accept email directly
    return from(
      this.supabaseService.auth.signInWithPassword({
        email: username,
        password: password,
      })
    ).pipe(
      map((response) => {
        if (response.error) {
          throw response.error;
        }
        return {
          id: response.data.user?.id,
          email: response.data.user?.email,
          username: response.data.user?.user_metadata?.['username'] || response.data.user?.email,
          roles: response.data.user?.user_metadata?.['roles'] || ['ROLE_USER'],
          accessToken: response.data.session?.access_token
        };
      })
    );
  }

  register(username: string, email: string, password: string): Observable<any> {
    return from(
      this.supabaseService.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            username: username,
            roles: ['ROLE_USER']
          }
        }
      })
    ).pipe(
      map((response) => {
        if (response.error) {
          throw response.error;
        }
        return {
          message: 'User registered successfully!',
          user: {
            id: response.data.user?.id,
            email: response.data.user?.email,
            username: username
          }
        };
      })
    );
  }

  logout(): Observable<any> {
    return from(this.supabaseService.auth.signOut()).pipe(
      map((response) => {
        if (response.error) {
          throw response.error;
        }
        return { message: 'Logged out successfully' };
      })
    );
  }
}
