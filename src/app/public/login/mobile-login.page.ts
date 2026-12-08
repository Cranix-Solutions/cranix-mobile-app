import { Component, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter, take } from 'rxjs/operators';
//Own modules
import { AuthenticationService } from 'src/app/services/auth.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { UtilsService } from 'src/app/services/utils.service';
import { LoginForm } from 'src/app/shared/models/server-models';

class server {
    name: string = ""
    url: string = ""
    user: LoginForm = new LoginForm()
    token: string = ""
}

@Component({
    standalone: false,
    selector: 'mobil-app-login',
    templateUrl: './mobile-login.page.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./login.page.scss'],
})
export class MobileLoginPage implements OnDestroy{
    connection: server = new server
    isAddConnectionOpen: boolean = false
    saveConnection: boolean = true;
    servers: server[] = [];
    totp: boolean = false;
    totppin: string = "";
    newConnection: boolean = false;
    titleAddEdit: string = ""
    private loginSubscription: Subscription

    constructor(
        public authService: AuthenticationService,
        private objectService: GenericObjectService,
        private utilsService: UtilsService,
        private router: Router
    ) {
        let tmp = JSON.parse(localStorage.getItem("servers"))
        if( tmp ) {
            this.servers = tmp
        }
        console.log(this.servers)
    }

    login(): void {
        this.authService.setUpSession(this.connection.user, this.connection.name);
    }

    checkPin() {
        let id: string = this.authService.crx2fa.split('#')[1]
        this.authService.checkTotPin(id, this.totppin);
    }

    sendPin() {
        let id: string = this.authService.crx2fa.split('#')[1]
        this.authService.sendPin(id).subscribe({
            next: (val) => { this.objectService.responseMessage(val) },
            error: (error) => { this.objectService.errorMessage(error) }
        })
    }

    ngOnDestroy() {
        this.loginSubscription?.unsubscribe();
    }

    onLogin() {
        this.utilsService.savedUrl = this.connection.url;
        this.authService.authenticationState.next(false);
        // Drop a subscription left over from a previous (failed) attempt so a
        // later successful login can not save the connection more than once.
        this.loginSubscription?.unsubscribe();
        this.authService.setUpSession( this.connection.user, this.connection.name )
        // The authenticationState is a BehaviorSubject that emits several times
        // during login. Only react to the successful login (state === true) and
        // take a single emission so the connection is saved exactly once.
        this.loginSubscription = this.authService.authenticationState.pipe(
            filter(state => state === true),
            take(1)
        ).subscribe(() => {
            console.log("Login ok")
            if(this.saveConnection){
                console.log("save connection")
                //this.connection.token = this.authService.session.token
                if(this.newConnection){
                    this.servers.push(this.connection)
                }
                console.log(this.servers)
                localStorage.setItem("servers", JSON.stringify(this.servers))
            }
            this.newConnection = false;
            this.isAddConnectionOpen = false;
        })
        
    }
    
    addEditConnection(i: number){
        console.log(this.isAddConnectionOpen)
        console.log("addEditConncetion called", i)
        if(i==-1){
            this.titleAddEdit = 'Add New Connection'
            this.newConnection = true
            this.connection = new server
        }else{
            this.titleAddEdit = 'Edit Connection'
            this.connection = this.servers[i]
            this.newConnection = false
            this.saveConnection = true
        }
        this.isAddConnectionOpen = true
    }
    connectServer(i: number){
        console.log("connectServer called", i)
        this.utilsService.savedUrl = this.servers[i].url
        this.authService.setUpSession( this.servers[i].user, this.servers[i].name )
        this.authService.authenticationState.subscribe(state => {
            console.log("Login OK")
        })
        console.log(i)
        this.isAddConnectionOpen = false
        this.router.navigate(['/']);
    }
    
    deleteServer(i: number){
        this.servers = this.servers.filter((value, index) => index != i)
        localStorage.setItem("servers",JSON.stringify(this.servers))
    }
}


