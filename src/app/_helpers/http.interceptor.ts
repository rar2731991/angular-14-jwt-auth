import { Injectable } from '@angular/core';
import { HttpEvent, HttpInterceptor, HttpHandler, HttpRequest, HTTP_INTERCEPTORS, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, from } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';

import { StorageService } from '../_services/storage.service';
import { SupabaseService } from '../_services/supabase.service';
import { EventBusService } from '../_shared/event-bus.service';
import { EventData } from '../_shared/event.class';

@Injectable()
export class HttpRequestInterceptor implements HttpInterceptor {
  private isRefreshing = false;

  constructor(
    private storageService: StorageService,
    private supabaseService: SupabaseService,
    private eventBusService: EventBusService
  ) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Add Supabase JWT token to requests
    return from(this.supabaseService.auth.getSession()).pipe(
      switchMap(({ data: { session } }) => {
        let clonedReq = req;

        if (session?.access_token) {
          clonedReq = req.clone({
            setHeaders: {
              Authorization: `Bearer ${session.access_token}`
            },
            withCredentials: true,
          });
        } else {
          clonedReq = req.clone({
            withCredentials: true,
          });
        }

        return next.handle(clonedReq).pipe(
          catchError((error) => {
            if (
              error instanceof HttpErrorResponse &&
              !req.url.includes('auth/signin') &&
              error.status === 401
            ) {
              return this.handle401Error(req, next);
            }

            return throwError(() => error);
          })
        );
      })
    );
  }

  private handle401Error(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!this.isRefreshing) {
      this.isRefreshing = true;

      if (this.storageService.isLoggedInSync()) {
        this.eventBusService.emit(new EventData('logout', null));
      }
      
      this.isRefreshing = false;
    }

    return next.handle(request);
  }
}

export const httpInterceptorProviders = [
  { provide: HTTP_INTERCEPTORS, useClass: HttpRequestInterceptor, multi: true },
];
