import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private supabaseService: SupabaseService) {}

  login(username: string, password: string): Observable<any> {
    // Supabase uses email for authentication
    // If username is an email, use it directly; otherwise, you may need to
    // look up the email from a users table or use username as email
    const email = username.includes('@') ? username : `${username}@example.com`;
    return this.supabaseService.signIn(email, password);
  }

  register(username: string, email: string, password: string): Observable<any> {
    return this.supabaseService.signUp(email, password, username);
  }

  logout(): Observable<any> {
    return this.supabaseService.signOut();
  }
}
