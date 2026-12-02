import { Injectable } from '@angular/core';
import { SwUpdate, VersionInstallationFailedEvent, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs/operators';

/**
 * Keeps the installed PWA up to date automatically.
 *
 * When a new build is deployed the Angular service worker downloads it in the
 * background. As soon as it is fully downloaded (`VERSION_READY`) we activate it
 * and reload the page, so the user always runs the latest version without any
 * manual action.
 *
 * All update checks are guarded: if the app is offline, or the URL the app was
 * served from is unavailable, the failed check is ignored and the app keeps
 * running on the cached version.
 */
@Injectable({ providedIn: 'root' })
export class PwaUpdateService {

    /** How often to poll for a new version (6 hours). */
    private readonly checkIntervalMs = 6 * 60 * 60 * 1000;

    /** Guards against triggering the reload more than once. */
    private reloading = false;

    constructor(private swUpdate: SwUpdate) {
        if (!this.swUpdate.isEnabled) {
            return;
        }

        // A new version is fully downloaded: activate it and reload immediately.
        this.swUpdate.versionUpdates
            .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
            .subscribe(() => this.activateAndReload());

        // A new version could not be installed: stay on the current version.
        this.swUpdate.versionUpdates
            .pipe(filter((evt): evt is VersionInstallationFailedEvent => evt.type === 'VERSION_INSTALLATION_FAILED'))
            .subscribe((evt) => console.error('Service worker version installation failed', evt.error));

        // The cached version is broken beyond repair: a full reload is required.
        this.swUpdate.unrecoverable.subscribe((evt) => {
            console.error('Service worker unrecoverable state', evt.reason);
            if (!this.reloading) {
                this.reloading = true;
                document.location.reload();
            }
        });

        // Check on startup, periodically and whenever the app becomes visible.
        this.checkForUpdate();
        setInterval(() => this.checkForUpdate(), this.checkIntervalMs);
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                this.checkForUpdate();
            }
        });
    }

    /**
     * Ask the service worker for a new version. Failing here (offline or an
     * unavailable source URL) must never break the running app.
     */
    private checkForUpdate(): void {
        this.swUpdate.checkForUpdate().catch((err) => {
            console.log('Service worker update check skipped', err);
        });
    }

    private async activateAndReload(): Promise<void> {
        if (this.reloading) {
            return;
        }
        this.reloading = true;
        try {
            await this.swUpdate.activateUpdate();
        } catch (err) {
            console.error('Service worker activateUpdate failed', err);
        }
        document.location.reload();
    }
}
