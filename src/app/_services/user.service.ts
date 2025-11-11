import { Injectable } from '@angular/core';
import { from, Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  constructor(private supabaseService: SupabaseService) {}

  getPublicContent(): Observable<any> {
    // Public content - no authentication required
    return of('Public Content: This is accessible to everyone.');
  }

  getUserBoard(): Observable<any> {
    // User board - requires authentication
    return from(this.supabaseService.auth.getUser()).pipe(
      map((response) => {
        if (response.error || !response.data.user) {
          throw new Error('Unauthorized');
        }
        return 'User Content: This is accessible to authenticated users.';
      }),
      catchError((error) => {
        throw error;
      })
    );
  }
  
  getModeratorBoard(): Observable<any> {
    // Moderator board - requires ROLE_MODERATOR
    return from(this.supabaseService.auth.getUser()).pipe(
      map((response) => {
        if (response.error || !response.data.user) {
          throw new Error('Unauthorized');
        }
        const roles = response.data.user.user_metadata?.['roles'] || [];
        if (!roles.includes('ROLE_MODERATOR') && !roles.includes('ROLE_ADMIN')) {
          throw new Error('Forbidden: Moderator access required');
        }
        return 'Moderator Content: This is accessible to moderators and admins.';
      }),
      catchError((error) => {
        throw error;
      })
    );
  }

  getAdminBoard(): Observable<any> {
    // Admin board - requires ROLE_ADMIN
    return from(this.supabaseService.auth.getUser()).pipe(
      map((response) => {
        if (response.error || !response.data.user) {
          throw new Error('Unauthorized');
        }
        const roles = response.data.user.user_metadata?.['roles'] || [];
        if (!roles.includes('ROLE_ADMIN')) {
          throw new Error('Forbidden: Admin access required');
        }
        return 'Admin Content: This is accessible to admins only.';
      }),
      catchError((error) => {
        throw error;
      })
    );
  }
}
