import { Injectable, NgZone } from '@angular/core';

/**
 * Minimal typing for the non-standard BeforeInstallPromptEvent.
 * See https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event
 */
interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    prompt(): Promise<void>;
}

/**
 * Handles installation of the web app as a PWA.
 *
 * Chromium based browsers (Android/desktop) expose the `beforeinstallprompt`
 * event which allows us to trigger the installation from our own button.
 * iOS/Safari has no such API, there the user must be guided through the
 * "Add to Home Screen" share menu manually.
 */
@Injectable({ providedIn: 'root' })
export class PwaInstallService {

    /** True when a native install prompt is available (Android / desktop Chromium). */
    canInstall = false;

    /** True when the app is already running as an installed app (standalone). */
    installed = false;

    /** True on iOS / iPadOS where no programmatic install is possible. */
    readonly isIOS: boolean = false;

    private deferredPrompt: BeforeInstallPromptEvent | null = null;

    constructor(private zone: NgZone) {
        this.isIOS = this.detectIOS();
        this.installed = this.detectInstalled();

        window.addEventListener('beforeinstallprompt', (event: Event) => {
            // Prevent the mini info bar from showing and keep the event so the
            // installation can be triggered later from our own button.
            event.preventDefault();
            this.deferredPrompt = event as BeforeInstallPromptEvent;
            this.zone.run(() => (this.canInstall = true));
        });

        window.addEventListener('appinstalled', () => {
            this.deferredPrompt = null;
            this.zone.run(() => {
                this.canInstall = false;
                this.installed = true;
            });
        });
    }

    /**
     * Whether the install hint should be shown on the login page.
     * It is hidden inside the native (Capacitor) app and once installed.
     */
    get showInstallUi(): boolean {
        return !this.isNative() && !this.installed;
    }

    /**
     * Trigger the native install prompt.
     * Returns true if the user accepted the installation.
     */
    async install(): Promise<boolean> {
        if (!this.deferredPrompt) {
            return false;
        }
        await this.deferredPrompt.prompt();
        const choice = await this.deferredPrompt.userChoice;
        this.deferredPrompt = null;
        this.zone.run(() => (this.canInstall = false));
        return choice?.outcome === 'accepted';
    }

    private detectInstalled(): boolean {
        return (
            window.matchMedia('(display-mode: standalone)').matches ||
            (window.navigator as any).standalone === true
        );
    }

    private detectIOS(): boolean {
        const ua = window.navigator.userAgent || '';
        const nav = window.navigator as any;
        return (
            /iPad|iPhone|iPod/.test(ua) ||
            // iPadOS 13+ reports itself as a Macintosh.
            (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1)
        );
    }

    private isNative(): boolean {
        const cap = (window as any).Capacitor;
        return !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
    }
}
