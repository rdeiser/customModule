import { Injectable } from '@angular/core';
import mixpanel from 'mixpanel-browser';
import { DOCUMENT } from '@angular/common';
import { Inject } from '@angular/core';
import { mixpanelProjectToken } from '../state/mixpanel-token.generated';

@Injectable({ providedIn: 'root' })
export class MixpanelService {
  private initialized = false;
  private pageStartTime = Date.now();

  constructor(@Inject(DOCUMENT) private document: Document) {
    // Auto-initialize with the token baked in at build time from build-settings.env.
    // Callers can still override by passing a different token to init().
    this.init(mixpanelProjectToken);
  }

  init(token: string = mixpanelProjectToken) {
    if (!this.initialized && token) {
      mixpanel.init(token, { debug: false, autocapture: false });
      mixpanel.register({
        vid: this.getVid()
      });
      this.initialized = true;
    }
  }

  track(eventName: string, properties: Record<string, any> = {}) {
    const mp = (window as any).mixpanel ?? mixpanel;
    if (!mp?.track) return;

    const enriched = {
      ...properties,
      page: this.document.location.pathname,
      page_url: this.document.location.href,
      referrer: this.document.referrer,
      timestamp: new Date().toISOString(),
      time_on_page_ms: Date.now() - this.pageStartTime,
      vid: this.getVid()
    };

    mp.track(eventName, enriched);
  }

  private getVid(): string {
    const params = new URLSearchParams(this.document.location.search);
    return params.get('vid') ?? 'UNKNOWN';
  }

  private getUserType(): string {
    return 'anonymous';
  }
}
