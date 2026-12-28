import { BehaviorSubject } from 'rxjs';
import { HttpClient, HttpHeaders, } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Platform, ToastController, NavController } from '@ionic/angular/lazy';
import { Storage } from '@ionic/storage-angular';
import { Router } from '@angular/router';
import { isDevMode } from '@angular/core';


//Own modules
import { UtilsService } from './utils.service';
import { UserResponse, LoginForm, Settings, ServerResponse, Crx2faSession } from 'src/app/shared/models/server-models';
import { LanguageService } from './language.service';

@Injectable({
    providedIn: 'root'
})

export class AuthenticationService {
    authenticationState = new BehaviorSubject(false);
    /**
     * Signals that a session was established from a token link. This is kept
     * separate from authenticationState because that one controls the app menu,
     * which must not be shown for external (trusted) pages.
     */
    sessionReady = new BehaviorSubject(false);
    isPWA: boolean = false;
    use2fa: boolean = false;
    crx2fa: string = "";
    url: string;
    //Token will be used only for CEPHALIX connections to overhand the CRANIX session
    token: string;
    session: UserResponse;
    error: string;
    headers: HttpHeaders;
    formHeaders: HttpHeaders;
    textHeaders: HttpHeaders;
    anyHeaders: HttpHeaders;
    longTimeHeader: HttpHeaders;
    settings: Settings = new Settings();
    requestedPath: string;
    minLgWidth = 769;
    minLgHeight = 600;
    //rowColors: string[] = ["#135d54", "#E2F3E5", "#AFC2B2"]
    rowColors: string[] = this.readRowColors()
    need2fa: boolean = false
    pinFalse: boolean = false;
    passwrodFalse: boolean = false;
    anonHeaders = new HttpHeaders({
        'Content-Type': "application/json",
        'Accept': "application/json"
    });
    public appPages = [];
    private defAppPages = [
      {
        title: 'Customers',
        url: '/pages/cephalix/customers',
        icon: 'albums'
      },
      {
        title: 'Institutes',
        url: '/pages/cephalix/institutes/all',
        icon: 'business'
      },
      {
        title: 'CEPHALIX Tickets',
        url: '/pages/cephalix/tickets',
        icon: 'pricetags'
      },
      {
        title: 'Help Desk',
        url: '/pages/cranix/helpdesk',
        icon: 'help-buoy'
      },
      {
        title: 'Tickets',
        url: '/pages/cranix/tickets',
        icon: 'ticket'
      },
      {
        title: 'Calendar',
        url: '/pages/cranix/calendar',
        icon: 'calendar'
      },
      {
        title: 'Groups',
        url: '/pages/cranix/groups',
        icon: 'people'
      },
      {
        title: 'Users',
        url: '/pages/cranix/users',
        icon: 'person'
      },
      {
        title: 'HWConfs',
        url: '/pages/cranix/hwconfs',
        icon: 'file-tray-stacked'
      },
      {
        title: 'Rooms',
        url: '/pages/cranix/rooms',
        icon: 'room'
      },
      {
        title: 'Devices',
        url: '/pages/cranix/devices',
        icon: 'desktop'
      },
      {
        title: 'Documents',
        url: '/pages/cranix/documents',
        icon: 'folder'
      },
      {
        title: 'Softwares',
        url: '/pages/cranix/softwares',
        icon: 'software'
      },
      {
        title: 'System',
        url: '/pages/cranix/system',
        icon: 'settings'
      },
      {
        title: 'Security',
        url: '/pages/cranix/security',
        icon: 'security'
      },
      {
        title: 'Lessons',
        url: '/pages/edu/lessons',
        icon: 'school'
      },
      {
        title: 'Profile',
        url: '/pages/cranix/profile',
        icon: 'man'
      },
      {
        title: 'MyGroups',
        url: '/pages/cranix/mygroups',
        icon: "people"
      },
      {
        title: "Informations",
        url: '/pages/cranix/informations',
        icon: 'library'
      },
      {
        title: 'Webmail',
        url: '/pages/cranix/webmail',
        icon: 'mail'
      }
    ];
    
    constructor(
        private http: HttpClient,
        private storage: Storage,
        private plt: Platform,
        private toastController: ToastController,
        private utilsService: UtilsService,
        private languageService: LanguageService,
        private router: Router,
        private navController: NavController
    ) {
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
        const isIOSStandalone = (window.navigator as any).standalone === true;
        this.isPWA = isStandalone || isIOSStandalone;
        this.plt.ready().then(() => {
            this.checkSession();
        });
    }

    /*
     * The row colors are defined once in src/theme/cranix-custom.scss as CSS
     * custom properties (--crx-row-color-*). Read them here so the stylesheet
     * stays the single source of truth. Falls back to the previous literals
     * when the stylesheet is not available yet (e.g. unit tests / SSR).
     */
    private readRowColors(): string[] {
        const fallback = ["#D2E3D5", "#E2F3E5", "#AFC2B2"];
        if (typeof document === 'undefined' || typeof getComputedStyle === 'undefined') {
            return fallback;
        }
        const style = getComputedStyle(document.documentElement);
        const read = (name: string, def: string) =>
            style.getPropertyValue(name).trim() || def;
        return [
            read('--crx-row-color-odd', fallback[0]),
            read('--crx-row-color-even', fallback[1]),
            read('--crx-row-color-header', fallback[2])
        ];
    }

    login(user: LoginForm) {
        console.log("auth.services.login called:", user)
        this.url = this.utilsService.hostName() + "/sessions/create";
        return this.http.post<UserResponse>(this.url, user, { headers: this.anonHeaders });
    }

    loadSettings() {
        console.log(this.settings)
        this.storage.get('myCranixSettings').then((myCranixSettings) => {
            if (myCranixSettings && myCranixSettings != "") {
                console.log("myCranixSettings");
                let myCranixSettingsHash = JSON.parse(myCranixSettings);
                console.log(myCranixSettingsHash);
                for (let key of Object.getOwnPropertyNames(this.settings)) {
                    if (myCranixSettingsHash.hasOwnProperty(key)) {
                        if (typeof this.settings[key] == "number") {
                            this.settings[key] = Number(myCranixSettingsHash[key]);
                        } else {
                            this.settings[key] = myCranixSettingsHash[key];
                        }
                    }
                }
                console.log(this.settings);
            }
        });
        this.languageService.setCustomLanguage();
    }

    setUpHeaders() {
        this.headers = new HttpHeaders({
            'Content-Type': "application/json",
            'Accept': "application/json",
            'Authorization': "Bearer " + this.session.token
        });
        this.formHeaders = new HttpHeaders({
            'Accept': "application/json",
            'Authorization': "Bearer " + this.session.token
        });
        this.anyHeaders = new HttpHeaders({
            'Accept': "*/*",
            'Authorization': "Bearer " + this.session.token
        });
        this.textHeaders = new HttpHeaders({
            'Accept': "text/plain",
            'Authorization': "Bearer " + this.session.token
        });
        this.longTimeHeader = new HttpHeaders({
            'Accept': "*/*",
            'Authorization': "Bearer " + this.session.token,
            'timeout': `${600000}`
        });
    }
    setupSessionByToken(token: string) {
        this.http.get<UserResponse>(this.utilsService.hostName() + "/sessions/byToken/" + token).subscribe({
            next: (val) => {
                this.session = val
                this.setUpHeaders();
                this.createMenu();
                //this.loadSettings();
                console.log(this.session)
                // Let pages that were opened directly with the token in the url
                // know that the session is ready (e.g. the trusted pages). Do not
                // set authenticationState: the menu must stay hidden.
                this.sessionReady.next(true);
                if (this.session.gotoPath) {
                    this.router.navigate([this.session.gotoPath]);
                } else {
                    this.error = "Ihr Token ist korrupt.";
                }
            },
            error: async (err) => {
                console.log(err)
                switch (err.status) {
                    case 401: { this.error = "Ihr Token ist ungültig."; break; }
                    case 402: { this.error = "Ihr Zugriff ist noch nicht gültig. Versuchen Sie es später!"; break; }
                    case 403: { this.error = "Ihr Zugriff ist abgelaufen."; break; }
                }
            }
        })
    }
    setUpSession(user: LoginForm, instituteName: string) {
        this.session = null;
        this.authenticationState.next(false);
        user.crx2faSessionId = this.utilsService.getCookie("crx2faSessionId");
        let subscription = this.login(user).subscribe({
            next: (val) => {
                console.log('login respons is', val);
                this.session = val;
                this.session['instituteName'] = instituteName;
                this.setUpHeaders();
                this.loadSettings();
                if (this.isAllowed("2fa.use")) {
                    if (this.session.crx2faSession) {
                        this.createMenu();
                        this.authenticationState.next(true);
                    } else if (this.session.crx2fas && this.session.crx2fas.length > 0) {
                        this.crx2fa = this.session.crx2fas[0];
                        this.use2fa = true;
                    } else {
                        this.session.mustSetup2fa = true;
                        this.session.acls = ["2fa.use"]
                        this.createMenu();
                        this.authenticationState.next(true);
                    }
                } else {
                    this.createMenu();
                    this.authenticationState.next(true);
                }
            },
            error: async (err) => {
                console.log('error is', err);
                // From ionic 7
                this.passwrodFalse = true;
                const toast = this.toastController.create({
                    position: "middle",
                    message: 'Passwort falsch!',
                    color: "danger",
                    duration: 3000
                });
                (await toast).present();

            },
            complete: () => {
                subscription.unsubscribe();
                console.log("login call completed" + this.session.role);
            }
        });
    }

    sendPin(id: string) {
        let url = this.utilsService.hostName() + `/2fas/sendpin`;
        let headers = new HttpHeaders({
            'Content-Type': "application/json",
            'Accept': "application/json"
        });
        let data = { crx2faId: id, token: this.session.token }
        console.log("sendPin", data);
        return this.http.post<ServerResponse>(url, data, { headers: headers })
    }

    checkTotPin(id: string, otPin: string) {
        let url = this.utilsService.hostName() + `/2fas/checkpin`;
        let headers = new HttpHeaders({
            'Content-Type': "application/json",
            'Accept': "application/json"
        });
        let data = { crx2faId: id, pin: otPin, token: this.session.token }
        this.http.post<Crx2faSession>(url, data, { headers: headers }).subscribe({
            next: (val) => {
                this.utilsService.setCookie("crx2faSessionId", val.id.toString(), val.validHours)
                console.log(val)
                this.createMenu();
                this.authenticationState.next(true)
            },
            error: async (err) => {
                // ionic 7
                this.pinFalse = true;
                const toast = this.toastController.create({
                    position: "middle",
                    message: 'Pin falsch!',
                    color: "danger",
                    duration: 3000
                });
                (await toast).present();
            }
        })
    }

    public loadSession() {
        console.log('loadSession', sessionStorage.getItem('shortName'))
        let url = this.utilsService.hostName() + `/sessions`;
        console.log(url);
        this.headers = new HttpHeaders({
            'Content-Type': "application/json",
            'Accept': "application/json",
            'Authorization': "Bearer " + this.token
        });
        this.formHeaders = new HttpHeaders({
            'Accept': "application/json",
            'Authorization': "Bearer " + this.token
        });
        this.textHeaders = new HttpHeaders({
            'Accept': "text/plain",
            'Authorization': "Bearer " + this.token
        });
        let sub = this.http.get(url, { headers: this.headers }).subscribe({
            next: (val) => {
                console.log("loadSession");
                console.log(val);
                this.session = <UserResponse>val;
                this.session['instituteName'] = sessionStorage.getItem('instituteName');
                console.log(this.session);
                this.loadSettings();
                this.createMenu();
                this.authenticationState.next(true);
            },
            error: (err) => { console.log(err) },
            complete: () => { sub.unsubscribe() }
        });
    }

    public logout() {
        this.appPages = []
        this.authenticationState.next(false);
        this.use2fa = false;
        this.requestedPath = ""
        if (!sessionStorage.getItem('shortName')) {
            console.log('logout', this.session.token)
            this.http.delete(this.utilsService.hostName() + `/sessions/${this.session.token}`, { headers: this.headers }).subscribe({
                next: () => { this.session = null; },
                error: () => { }
            });
        }
        this.session = null;
        // Reset the Ionic navigation stack so the protected pages (and their
        // components, e.g. the toolbar pollers) are actually destroyed.
        this.navigateToLogin();
    }

    /**
     * Go back to the login page and clear the navigation stack.
     */
    private navigateToLogin() {
        this.navController.navigateRoot(this.isPWA ? '/mobillogin' : '/login');
    }

    public isAuthenticated() {
        return this.authenticationState.value;
    }

    /**
     * Check if the session was created.
     */
    public checkSession() {
        if (this.session) {
            this.authenticationState.next(true);
        } else {
            this.authenticationState.next(false);
        }
    }
    /**
     * Delivers the token of the session.
     */
    public getToken() {
        if (this.session) {
            return this.session.token;
        }
        return null;
    }

    /**
     * Delivers the wohle session array.
     */
    public getSession() {
        return this.session;
    }
    /**
     * Delivers the list of the acls assigned to the user
     * @returns The list of the owned acl
     */
    public getMyAcls() {
        if (this.session) {
            return this.session.acls;
        }
        return null;
    }
    /**
     *
     * @param acls Checks if some acls are allowed for the user.
     * @return True or false
     */
    public isOneOfAllowed(acls: string[]) {
        for (let acl of acls) {
            if (this.session.acls.indexOf(acl) > -1) {
                return true;
            }
        }
        return false
    }

    public isAllowed(acl: string) {
        if (!this.session || !this.session.acls) {
            return false
        }
        return (this.session.acls.indexOf(acl) > -1);
    }

    /**
     * Checks if a route is allowed for the session user
     * @param route The route to check
     * @returns True or false
     */
    public isRouteAllowed(route: string) {
        if (route.startsWith('/pages/cranix/tickets')) {
            return this.isOneOfAllowed(['crxticket.worker', 'crxticket.manager'])
        }
        if (route.startsWith('/pages/cranix/helpdesk')) {
            return this.isAllowed('crxticket.use') &&
                !this.isOneOfAllowed(['crxticket.worker', 'crxticket.manager'])
        }
        if (route.startsWith('/pages/cranix/webmail')) {
            return this.isAllowed('mail.use')
        }
        switch (route) {
            case '/logout': { return true }
            case "/pages/cephalix/customers": { return this.isAllowed('customer.manage') }
            case "/pages/cephalix/institutes": { return this.isAllowed('cephalix.manage') }
            case "/pages/cephalix/institutes/all": { return this.isAllowed('cephalix.manage') }
            case "/pages/cephalix/tickets": { return this.isAllowed('cephalix.ticket') }
            case "/pages/cranix/calendar": { return this.isOneOfAllowed(['calendar.manage', 'calendar.use', 'calendar.read']) }
            case "/pages/cranix/documents": { return this.isAllowed('documents.search') }
            case "/pages/cranix/devices": { return this.isAllowed('device.manage') }
            case "/pages/cranix/devices/all": { return this.isAllowed('device.manage') }
            case "/pages/cranix/groups": { return this.isAllowed('group.manage') }
            case "/pages/cranix/hwconfs": { return this.isAllowed('hwconf.manage') }
            case "/pages/cranix/informations": { return this.isAllowed('permitall') }
            case "/pages/cranix/mygroups": { return this.isAllowed('education.group') }
            case "/pages/cranix/myusers": { return this.isAllowed('education.user') }
            case "/pages/cranix/profile": { return this.isOneOfAllowed(['permitall', '2fa.use']) }
            case "/pages/cranix/profile/myFiles": { return this.isAllowed('permitall') }
            case "/pages/cranix/profile/myself": { return this.isAllowed('permitall') }
            case "/pages/cranix/profile/mydevice": { return this.isAllowed('permitall') }
            case "/pages/cranix/profile/crx2fa": { return this.isAllowed('2fa.use') }
            case "/pages/cranix/rooms": { return this.isAllowed('room.manage') }
            case "/pages/cranix/rooms/all": { return this.isAllowed('room.manage') }
            case "/pages/cranix/users": { return this.isAllowed('user.manage') }
            case "/pages/cranix/users/all": { return this.isAllowed('user.manage') }
            case "/pages/cranix/system": { return this.isAllowed('system.status') }
            case "/pages/cranix/softwares": { return this.isAllowed('software.manage') }
            case "/pages/cranix/security": { return this.isOneOfAllowed(['system.firewall', 'system.proxy']) }
            //TODO education.challenges
            case "/pages/edu/lessons": { return this.isAllowed('permitall') }
            case "/pages/edu/lessons/tests": { return this.isAllowed('permitall') }
            case "/pages/edu/lessons/challenges": { return this.isAllowed('challenge.manage') }
            case "/pages/edu/lessons/roomcontrol": { return this.isAllowed('education.room') }
            case "institutes/:id": { return this.isAllowed('cephalix.modify') }
            case "customers/:id": { return this.isAllowed('customer.modify') }
            case "tickets/:id": { return this.isAllowed('cephalix.ticket') }
            case "devices/:id": { return this.isAllowed('device.modify') }
            case "groups/:id": { return this.isAllowed('group.modify') }
            case "hwconfs/:id": { return this.isAllowed('hwconf.modify') }
            case "rooms/:id": { return this.isAllowed('room.modify') }
            case "users/:id": { return this.isAllowed('user.modify') }
        }
        return false;
    }

    public log(arg1, ...args) {
        if (this.settings.debug || isDevMode()) {
            console.log(arguments)
        }
    }

    public isMD() {
        /*if(this.isPWA) {
            return true;
        }*/
        return window.innerWidth < this.minLgWidth || window.innerHeight < this.minLgHeight;
    }

    public getSize() {
        return window.innerWidth + "x" + window.innerHeight
    }

    async showInfo() {
        const toast = this.toastController.create({
            position: "middle",
            message: 'Copyright 2026 Helmuth and Peter Varkoly, Nuremberg Germany. Built: ' +
                'VERSION-PLACE-HOLDER',
            color: "success",
            duration: 5000
        });
        (await toast).present();
    }

    createMenu() {
        this.appPages = []
        for (let page of this.defAppPages) {
            if (this.isRouteAllowed(page.url)) {
              if (page.title == 'Lessons') {
                if (this.isAllowed('challenge.manage')) {
                  page.url = "/pages/edu/lessons/challenges"
                } else {
                  page.url = "/pages/edu/lessons/tests"
                }
              }
              this.appPages.push(page);
            }
        }
        console.log(this.appPages)
    }
}
