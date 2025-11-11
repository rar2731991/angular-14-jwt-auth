import { Injectable } from '@angular/core';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { Observable, from, BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private supabase: SupabaseClient;
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor() {
    this.supabase = createClient(
      environment.supabase.url,
      environment.supabase.key
    );

    this.currentUserSubject = new BehaviorSubject<User | null>(null);
    this.currentUser = this.currentUserSubject.asObservable();

    // Initialize current user
    this.supabase.auth.getUser().then(({ data }) => {
      this.currentUserSubject.next(data.user);
    });

    // Listen for auth changes
    this.supabase.auth.onAuthStateChange((event, session) => {
      this.currentUserSubject.next(session?.user ?? null);
    });
  }

  get client(): SupabaseClient {
    return this.supabase;
  }

  // Auth methods
  signUp(email: string, password: string, username?: string): Observable<any> {
    return from(
      this.supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username || email.split('@')[0],
          },
        },
      })
    );
  }

  signIn(email: string, password: string): Observable<any> {
    return from(
      this.supabase.auth.signInWithPassword({
        email,
        password,
      })
    );
  }

  signOut(): Observable<any> {
    return from(this.supabase.auth.signOut());
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getSession(): Observable<any> {
    return from(this.supabase.auth.getSession());
  }

  // Database methods
  from(table: string) {
    return this.supabase.from(table);
  }

  // Storage methods
  storage(bucket: string) {
    return this.supabase.storage.from(bucket);
  }
}
