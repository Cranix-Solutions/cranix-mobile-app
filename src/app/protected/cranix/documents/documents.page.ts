import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AlertController } from '@ionic/angular/lazy';
import { Storage } from '@ionic/storage-angular';
import { AuthenticationService } from 'src/app/services/auth.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LanguageService } from 'src/app/services/language.service';
import { DocumentsService } from 'src/app/services/documents.service';
import { LoadingService } from 'src/app/services/loading.service';
import { Document, DocumentFolder, DocumentRight, DocumentVersion, Group, User } from 'src/app/shared/models/data-model';

@Component({
    standalone: false,
    selector: 'cranix-documents',
    templateUrl: './documents.page.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./documents.page.scss'],
})
export class DocumentsPage implements OnInit, OnDestroy {

    scope: string = 'my'
    viewMode: number = 0;
    viewModes: string[] = ['list', 'grid'];
    showAllFiles: boolean = false
    users: any[] = []
    groups: any[] = []
    searchText: string = ""

    allDocs: Document[] = []
    folders: DocumentFolder[] = []
    currentFolder: DocumentFolder = null
    folderPath: DocumentFolder[] = []
    currentDocs: Document[] = []
    currentFolders: DocumentFolder[] = []

    selectedDocument: Document = new Document()
    versions: DocumentVersion[] = []
    rights: DocumentRight[] = []
    moveFolders: DocumentFolder[] = []
    moveTarget: number = 0

    isDocumentFormOpen: boolean = false
    isFolderFormOpen: boolean = false
    isVersionsOpen: boolean = false
    isRightsOpen: boolean = false
    isMoveOpen: boolean = false
    isEditOpen: boolean = false

    isDocumentMenuOpen: boolean = false
    isFolderMenuOpen: boolean = false
    isVersionMenuOpen: boolean = false
    menuEvent: any
    menuDocument: Document = null
    menuFolder: DocumentFolder = null
    menuVersion: DocumentVersion = null

    docName: string = ""
    docDescription: string = ""
    docTags: string = ""
    docProtected: boolean = false
    docUploadFile: File = null
    newDocIsOnline: boolean = false
    newDocContent: string = ""

    onlineDocument: Document = new Document()
    onlineContent: string = ""
    onlineComment: string = ""
    onlineReadOnly: boolean = true
    isOnlineOpen: boolean = false

    isMediaOpen: boolean = false
    mediaDocument: Document = null
    mediaDocuments: Document[] = []
    mediaIndex: number = 0
    mediaVersion: DocumentVersion = null
    mediaUrl: SafeUrl = null
    mediaObjectURL: string = ""
    mediaWidth: string = ""
    mediaHeight: string = ""
    slideshowPlaying: boolean = false
    private slideshowTimer: any = null

    newFolderName: string = ""
    newFolderDescription: string = ""

    newVersionComment: string = ""
    newVersionFile: File = null

    editName: string = ""
    editDescription: string = ""
    editTags: string = ""
    editProtected: boolean = false

    rightUser: User = new User()
    rightGroup: Group = new Group()
    rightMayWrite: boolean = false

    constructor(
        public authService: AuthenticationService,
        public objectService: GenericObjectService,
        public languageS: LanguageService,
        public alertCtrl: AlertController,
        private documentsService: DocumentsService,
        private loadingService: LoadingService,
        private storage: Storage,
        private sanitizer: DomSanitizer
    ) {
    }

    ngOnInit() {
	console.log(this.viewMode)
	if( !this.authService.isAllowed('documents.add') ){
		this.scope = "shared"
	}
        this.storage.get('documentsViewMode').then(val => {
            if (val && Number.isInteger(val) ) {
                this.viewMode = val;
            }
        });
	console.log(this.viewMode)
        this.loadSelectors();
        this.readData();
    }

    setViewMode() {
	console.log(this.viewMode)
	if( this.viewMode+1  == this.viewModes.length ){
		this.viewMode = 0
	} else {
		this.viewMode = this.viewMode +1;
	}
	console.log(this.viewMode)
        this.storage.set('documentsViewMode', this.viewMode);
    }

    toggleShowAllFiles() {
        this.showAllFiles = !this.showAllFiles;
        this.updateCurrentView();
    }

    documentFolderPath(document: Document): string {
        if (!document.folderId) {
            return this.languageS.trans('Root folder');
        }
        let names: string[] = [];
        let folder = this.folders.find(f => f.id == document.folderId);
        while (folder) {
            names.unshift(folder.name);
            folder = this.folders.find(f => f.id == folder.parentFolderId);
        }
        return names.join(' / ');
    }

    loadSelectors() {
        this.objectService.getObjects('user').then(resp => resp.json()).then(val => this.users = val);
        this.objectService.getObjects('group').then(resp => resp.json()).then(val => this.groups = val);
    }

    readData() {
        if (this.scope == 'my') {
            this.documentsService.getFolders().subscribe(val => {
                this.folders = val;
                this.updateCurrentView();
            });
        } else {
            this.folders = [];
        }
        let filter: Document = {} as Document;
        if (this.searchText && this.searchText.length > 0) {
            filter.name = this.searchText;
        }
        this.documentsService.search(filter).subscribe(val => {
            this.allDocs = val;
            this.updateCurrentView();
        });
    }

    ownDocument(document: Document) {
        return document.creatorId && document.creatorId == this.authService.session.userId;
    }

    isVersionOwner(version: DocumentVersion) {
        return !!version.creator && version.creator.id == this.authService.session.userId;
    }

    mayModify(document: Document) {
        return this.authService.isAllowed('documents.modify');
    }

    isLockedByMe(document: Document) {
        return !!document.lockedBy && document.lockedBy.id == this.authService.session.userId;
    }

    isLockedByOther(document: Document) {
        return !!document.lockedBy && !this.isLockedByMe(document);
    }

    canLock(document: Document) {
        return this.mayModify(document) && document.mayWrite && !document.isVersionProtected && !document.locked;
    }

    mayUnlock(document: Document) {
        return document.locked && (this.ownDocument(document) || this.isLockedByMe(document));
    }

    isOnlineDocument(document: Document): boolean {
        return document.mimeType == 'text/html';
    }

    isImage(document: Document): boolean {
        return !!document.mimeType && document.mimeType.startsWith('image/');
    }

    isVideo(document: Document): boolean {
        return !!document.mimeType && document.mimeType.startsWith('video/');
    }

    /**
     * Images and videos can be displayed directly in the browser using HTML5
     * instead of forcing the user to download them.
     */
    isMediaDocument(document: Document): boolean {
        return this.isImage(document) || this.isVideo(document);
    }

    /**
     * Opens a document in the viewer that fits its type: online (HTML) documents
     * in the rich text editor, images and videos in the HTML5 media viewer and
     * everything else is downloaded.
     */
    openDocument(document: Document) {
        if (this.isOnlineDocument(document)) {
            this.openOnlineDocument(document);
        } else if (this.isMediaDocument(document)) {
            this.openMedia(document);
        } else {
            this.downloadDocument(document);
        }
    }

    /**
     * An online document may only be modified by users who own it or who were
     * granted write access (document.mayWrite) and who hold the documents.modify
     * permission. Locked documents can only be edited by the user holding the lock.
     */
    canEditOnline(document: Document): boolean {
        return this.authService.isAllowed('documents.modify')
            && document.mayWrite
            && !this.isLockedByOther(document)
            && (!document.isVersionProtected || this.ownDocument(document));
    }

    updateCurrentView() {
        if (this.scope == 'shared') {
            this.currentFolders = [];
            this.currentDocs = this.allDocs.filter(d => !this.ownDocument(d));
            return;
        }
        let owned = this.allDocs.filter(d => this.ownDocument(d));
        if (this.showAllFiles) {
            this.currentFolders = [];
            this.currentDocs = owned;
            return;
        }
        let folderIds = this.folders.map(f => f.id);
        if (this.currentFolder) {
            this.currentFolders = this.folders.filter(f => f.parentFolderId == this.currentFolder.id);
            this.currentDocs = owned.filter(d => d.folderId == this.currentFolder.id);
        } else {
            this.currentFolders = this.folders.filter(f => !f.parentFolderId || f.parentFolderId == 0);
            this.currentDocs = owned.filter(d => !d.folderId || folderIds.indexOf(d.folderId) == -1);
        }
    }

    scopeChanged() {
        this.currentFolder = null;
        this.folderPath = [];
        this.readData();
    }

    enterFolderIndex(idx: number) {
	this.currentFolder = this.folderPath[idx];
	this.folderPath.splice(idx);
        this.updateCurrentView();
    }

    enterFolder(folder: DocumentFolder) {
        if (this.currentFolder) {
            this.folderPath.push(this.currentFolder);
        }
        this.currentFolder = folder;
        this.updateCurrentView();
    }

    enterParentFolder() {
        if (this.folderPath.length == 0) {
            this.currentFolder = null;
        } else {
            this.currentFolder = this.folderPath.pop();
        }
        this.updateCurrentView();
    }

    goToRoot() {
        this.currentFolder = null;
        this.folderPath = [];
        this.updateCurrentView();
    }

    onDocFileSelected(event) {
        this.docUploadFile = event.target.files[0];
    }

    openDocumentForm(isOnline: boolean) {
        this.newDocIsOnline = isOnline;
        this.docName = "";
        this.docDescription = "";
        this.docTags = "";
        this.docProtected = false;
        this.docUploadFile = null;
        this.newDocContent = "";
        this.isDocumentFormOpen = true;
    }

    async submitDocument() {
        let fd = new FormData();
        if (this.newDocIsOnline) {
            if (!this.docName || this.docName.length == 0) {
                this.objectService.warningMessage(this.languageS.trans('A document name must be set!'));
                return;
            }
            fd.append('file', new Blob([this.newDocContent || ""], { type: "text/html" }), this.onlineFileName(this.docName));
        } else {
            if (!this.docUploadFile) {
                this.objectService.warningMessage(this.languageS.trans('Please select a file to upload!'));
                return;
            }
            fd.append('file', this.docUploadFile, this.docUploadFile.name);
        }
        if (this.docName && this.docName.length > 0) { fd.append('name', this.docName); }
        if (this.docDescription && this.docDescription.length > 0) { fd.append('description', this.docDescription); }
        if (this.docTags && this.docTags.length > 0) { fd.append('tags', this.docTags); }
        if (this.docProtected) { fd.append('isVersionProtected', 'true'); }
        if (this.currentFolder && this.currentFolder.id > 0) { fd.append('folderId', "" + this.currentFolder.id); }
        if (!await this.loadingService.show()) { return; }
        this.documentsService.add(fd).subscribe({
            next: async (val) => {
                await this.loadingService.hide();
                this.objectService.responseMessage(val);
                this.closeDocumentForm();
                this.readData();
            },
            error: async (err) => {
                await this.loadingService.hide();
                this.objectService.errorMessage(err);
            }
        });
    }

    closeDocumentForm() {
        this.isDocumentFormOpen = false;
        this.newDocIsOnline = false;
        this.docName = "";
        this.docDescription = "";
        this.docTags = "";
        this.docProtected = false;
        this.docUploadFile = null;
        this.newDocContent = "";
    }

    onlineFileName(name: string): string {
        let base = (name && name.length > 0) ? name : "document";
        return base.replace(/[^a-zA-Z0-9._\- ]/g, "_") + ".html";
    }

    downloadDocument(document: Document) {
        this.fetchContent(document);
    }

    fetchContent(document: Document) {
        this.documentsService.getContent(document.id).subscribe(resp => {
            this.documentsService.download(resp, document.fileName);
        });
    }

    openOnlineDocument(document: Document, version?: DocumentVersion) {
        this.onlineDocument = document;
        this.onlineContent = "";
        this.onlineComment = "";
        this.onlineReadOnly = version
            ? !(version.isCurrent && this.canEditOnline(document))
            : !this.canEditOnline(document);
        this.isOnlineOpen = true;
        let content$ = version
            ? this.documentsService.getVersionContentText(document.id, version.versionNumber)
            : this.documentsService.getContentText(document.id);
        content$.subscribe({
            next: (val) => {
                this.onlineContent = val;
            },
            error: (err) => {
                this.objectService.errorMessage(err);
                this.isOnlineOpen = false;
            }
        });
    }

    /**
     * Opens the content of a version in the online viewer. Only online documents
     * (rich text / HTML) can be opened this way; for other documents this is a no-op.
     */
    openVersionContent(version: DocumentVersion) {
        if (this.isOnlineDocument(this.selectedDocument)) {
            this.openOnlineDocument(this.selectedDocument, version);
        } else if (this.isMediaDocument(this.selectedDocument)) {
            this.openMediaVersion(this.selectedDocument, version);
        }
    }

    /**
     * Opens an image or video in the HTML5 media viewer. When the current view
     * contains more than one image the viewer offers a slideshow over all images
     * of the view.
     */
    openMedia(document: Document) {
        this.mediaVersion = null;
        if (this.isImage(document)) {
            this.mediaDocuments = this.currentDocs.filter(d => this.isImage(d));
            this.mediaIndex = this.mediaDocuments.findIndex(d => d.id == document.id);
            if (this.mediaIndex < 0) {
                this.mediaDocuments = [document];
                this.mediaIndex = 0;
            }
        } else {
            this.mediaDocuments = [document];
            this.mediaIndex = 0;
        }
        this.isMediaOpen = true;
        this.loadMedia();
    }

    /**
     * Opens a single version of an image or video document in the HTML5 media
     * viewer. No slideshow is offered for a specific version.
     */
    openMediaVersion(document: Document, version: DocumentVersion) {
        this.mediaVersion = version;
        this.mediaDocuments = [document];
        this.mediaIndex = 0;
        this.isMediaOpen = true;
        this.loadMedia();
    }

    async loadMedia() {
        this.releaseMediaUrl();
        this.resetMediaSize();
        this.mediaDocument = this.mediaDocuments[this.mediaIndex];
        if (!this.mediaDocument) { return; }
        const content$ = this.mediaVersion
            ? this.documentsService.getVersionContent(this.mediaDocument.id, this.mediaVersion.versionNumber)
            : this.documentsService.getContent(this.mediaDocument.id);
        if (!await this.loadingService.show()) { return; }
        content$.subscribe({
            next: async (resp) => {
                await this.loadingService.hide();
                const contentType = resp.headers.get('Content-Type') || this.mediaDocument.mimeType || 'application/octet-stream';
                const blob: Blob = new Blob([resp.body!], { type: contentType });
                this.mediaObjectURL = window.URL.createObjectURL(blob);
                this.mediaUrl = this.sanitizer.bypassSecurityTrustUrl(this.mediaObjectURL);
            },
            error: async (err) => {
                await this.loadingService.hide();
                this.objectService.errorMessage(err);
                this.closeMedia();
            }
        });
    }

    releaseMediaUrl() {
        if (this.mediaObjectURL) {
            window.URL.revokeObjectURL(this.mediaObjectURL);
            this.mediaObjectURL = "";
        }
        this.mediaUrl = null;
    }

    /**
     * Sizes the media modal to the aspect ratio of the loaded media and clamps
     * it to the available viewport. This avoids the disturbing fixed-size window
     * and the letterboxing that comes with it for pictures and videos.
     */
    onMediaLoaded(event: Event) {
        const el = event.target as HTMLImageElement | HTMLVideoElement;
        let naturalWidth = 0;
        let naturalHeight = 0;
        if (el instanceof HTMLVideoElement) {
            naturalWidth = el.videoWidth;
            naturalHeight = el.videoHeight;
        } else {
            naturalWidth = (el as HTMLImageElement).naturalWidth;
            naturalHeight = (el as HTMLImageElement).naturalHeight;
        }
        this.fitMediaToViewport(naturalWidth, naturalHeight);
    }

    /**
     * Computes the modal size for the given media dimensions. The media is
     * never upscaled and the resulting window always fits into the viewport.
     */
    fitMediaToViewport(naturalWidth: number, naturalHeight: number) {
        if (!naturalWidth || !naturalHeight) {
            this.resetMediaSize();
            return;
        }
        const headerHeight = 56;
        const maxWidth = window.innerWidth * 0.95;
        const maxHeight = window.innerHeight * 0.95 - headerHeight;
        const scale = Math.min(1, maxWidth / naturalWidth, maxHeight / naturalHeight);
        this.mediaWidth = Math.round(naturalWidth * scale) + 'px';
        this.mediaHeight = Math.round(naturalHeight * scale + headerHeight) + 'px';
    }

    /**
     * Falls back to a viewport relative default size while the media is loading.
     */
    resetMediaSize() {
        this.mediaWidth = "";
        this.mediaHeight = "";
    }

    closeMedia() {
        this.stopSlideshow();
        this.isMediaOpen = false;
        this.releaseMediaUrl();
        this.resetMediaSize();
        this.mediaDocuments = [];
        this.mediaIndex = 0;
        this.mediaDocument = null;
        this.mediaVersion = null;
    }

    hasImageSlideshow(): boolean {
        return !this.mediaVersion && this.mediaDocuments.length > 1 && this.isImage(this.mediaDocument);
    }

    nextMedia() {
        if (this.mediaDocuments.length < 2) { return; }
        this.mediaIndex = (this.mediaIndex + 1) % this.mediaDocuments.length;
        this.loadMedia();
    }

    prevMedia() {
        if (this.mediaDocuments.length < 2) { return; }
        this.mediaIndex = (this.mediaIndex - 1 + this.mediaDocuments.length) % this.mediaDocuments.length;
        this.loadMedia();
    }

    toggleSlideshow() {
        if (this.slideshowPlaying) {
            this.stopSlideshow();
        } else {
            this.startSlideshow();
        }
    }

    startSlideshow() {
        if (!this.hasImageSlideshow()) { return; }
        this.slideshowPlaying = true;
        this.slideshowTimer = setInterval(() => this.nextMedia(), 4000);
    }

    stopSlideshow() {
        this.slideshowPlaying = false;
        if (this.slideshowTimer) {
            clearInterval(this.slideshowTimer);
            this.slideshowTimer = null;
        }
    }

    ngOnDestroy() {
        this.stopSlideshow();
        this.releaseMediaUrl();
    }

    async saveOnlineDocument() {
        if (!this.canEditOnline(this.onlineDocument)) {
            this.objectService.warningMessage(this.languageS.trans('You are not allowed to modify this document!'));
            return;
        }
        let fd = new FormData();
        fd.append('file', new Blob([this.onlineContent || ""], { type: "text/html" }), this.onlineFileName(this.onlineDocument.name));
        if (this.onlineComment && this.onlineComment.length > 0) { fd.append('comment', this.onlineComment); }
        if (!await this.loadingService.show()) { return; }
        this.documentsService.addVersion(this.onlineDocument.id, fd).subscribe({
            next: async (val) => {
                await this.loadingService.hide();
                this.objectService.responseMessage(val);
                this.onlineComment = "";
                this.isOnlineOpen = false;
                if (this.isVersionsOpen) { this.loadVersions(); }
                this.readData();
            },
            error: async (err) => {
                await this.loadingService.hide();
                this.objectService.errorMessage(err);
            }
        });
    }

    lockDocument(document: Document) {
        this.documentsService.lock(document.id).subscribe(val => {
            this.objectService.responseMessage(val);
            this.readData();
        });
    }

    unlockDocument(document: Document) {
        this.documentsService.unlock(document.id).subscribe(val => {
            this.objectService.responseMessage(val);
            this.readData();
        });
    }

    async deleteDocument(document: Document) {
        const alert = await this.alertCtrl.create({
            header: this.languageS.trans('Confirm!'),
            message: this.languageS.trans('Do you realy want to delete?') + " " + document.name,
            buttons: [
                { text: this.languageS.trans('Cancel'), role: 'cancel' },
                {
                    text: this.languageS.trans('OK'),
                    handler: () => {
                        this.documentsService.delete(document.id).subscribe(val => {
                            this.objectService.responseMessage(val);
                            this.readData();
                        });
                    }
                }
            ]
        });
        alert.present();
    }

    openEdit(document: Document) {
        this.selectedDocument = document;
        this.editName = document.name;
        this.editDescription = document.description;
        this.editTags = document.tags;
        this.editProtected = document.isVersionProtected;
        this.isEditOpen = true;
    }

    async submitEdit() {
        let document = new Document();
        document.id = this.selectedDocument.id;
        document.name = this.editName;
        document.description = this.editDescription;
        document.tags = this.editTags;
        if (this.ownDocument(this.selectedDocument)) {
            document.isVersionProtected = this.editProtected;
        }
        if (!await this.loadingService.show()) { return; }
        this.documentsService.patch(document).subscribe({
            next: async (val) => {
                await this.loadingService.hide();
                this.objectService.responseMessage(val);
                this.isEditOpen = false;
                this.readData();
            },
            error: async (err) => {
                await this.loadingService.hide();
                this.objectService.errorMessage(err);
            }
        });
    }

    async submitFolder() {
        if (!this.newFolderName || this.newFolderName.length == 0) {
            this.objectService.warningMessage(this.languageS.trans('A folder name must be set!'));
            return;
        }
        let folder = new DocumentFolder();
        folder.name = this.newFolderName;
        folder.description = this.newFolderDescription;
        if (this.currentFolder && this.currentFolder.id > 0) {
            folder.parentFolderId = this.currentFolder.id;
        } else {
            folder.parentFolderId = null;
        }
        if (!await this.loadingService.show()) { return; }
        this.documentsService.createFolder(folder).subscribe({
            next: async (val) => {
                await this.loadingService.hide();
                this.objectService.responseMessage(val);
                this.closeFolderForm();
                this.readData();
            },
            error: async (err) => {
                await this.loadingService.hide();
                this.objectService.errorMessage(err);
            }
        });
    }

    closeFolderForm() {
        this.isFolderFormOpen = false;
        this.newFolderName = "";
        this.newFolderDescription = "";
    }

    async deleteFolder(folder: DocumentFolder) {
        const alert = await this.alertCtrl.create({
            header: this.languageS.trans('Confirm!'),
            message: this.languageS.trans('Do you realy want to delete?') + " " + folder.name,
            buttons: [
                { text: this.languageS.trans('Cancel'), role: 'cancel' },
                {
                    text: this.languageS.trans('OK'),
                    handler: () => {
                        this.documentsService.deleteFolder(folder.id).subscribe(val => {
                            this.objectService.responseMessage(val);
                            if (this.currentFolder && this.currentFolder.id == folder.id) {
                                this.goToRoot();
                            } else {
                                this.readData();
                            }
                        });
                    }
                }
            ]
        });
        alert.present();
    }

    openVersions(document: Document) {
        this.selectedDocument = document;
        this.isVersionsOpen = true;
        this.loadVersions();
    }

    loadVersions() {
        this.documentsService.getVersions(this.selectedDocument.id).subscribe(val => {
            this.versions = val;
        });
    }

    onVersionFileSelected(event) {
        this.newVersionFile = event.target.files[0];
    }

    async addVersion() {
        if (!this.newVersionFile) {
            this.objectService.warningMessage(this.languageS.trans('Please select a file to upload!'));
            return;
        }
        let fd = new FormData();
        fd.append('file', this.newVersionFile, this.newVersionFile.name);
        if (this.newVersionComment && this.newVersionComment.length > 0) {
            fd.append('comment', this.newVersionComment);
        }
        if (!await this.loadingService.show()) { return; }
        this.documentsService.addVersion(this.selectedDocument.id, fd).subscribe({
            next: async (val) => {
                await this.loadingService.hide();
                this.objectService.responseMessage(val);
                this.newVersionFile = null;
                this.newVersionComment = "";
                this.loadVersions();
                this.readData();
            },
            error: async (err) => {
                await this.loadingService.hide();
                this.objectService.errorMessage(err);
            }
        });
    }

    downloadVersion(version: DocumentVersion) {
        this.documentsService.getVersionContent(this.selectedDocument.id, version.versionNumber).subscribe(resp => {
            let fileName = version.fileName;
            if (version.creator && version.creator.id != this.selectedDocument.creatorId) {
                fileName = version.creator.fullName + "_" + fileName;
            }
	    console.log(fileName);
            this.documentsService.download(resp, fileName, true);
        });
    }

    restoreVersion(version: DocumentVersion) {
        this.documentsService.restore(this.selectedDocument.id, version.versionNumber).subscribe(val => {
            this.objectService.responseMessage(val);
            this.loadVersions();
            this.readData();
        });
    }

    async deleteVersion(version: DocumentVersion) {
        if (!this.ownDocument(this.selectedDocument) && !this.isVersionOwner(version)) {
            this.objectService.warningMessage(this.languageS.trans('You are not allowed to delete this version!'));
            return;
        }
        const alert = await this.alertCtrl.create({
            header: this.languageS.trans('Confirm!'),
            message: this.languageS.trans('Do you realy want to delete?') + " " + version.fileName,
            buttons: [
                { text: this.languageS.trans('Cancel'), role: 'cancel' },
                {
                    text: this.languageS.trans('OK'),
                    handler: () => {
                        this.documentsService.deleteVersion(this.selectedDocument.id, version.versionNumber).subscribe(val => {
                            this.objectService.responseMessage(val);
                            this.loadVersions();
                            this.readData();
                        });
                    }
                }
            ]
        });
        alert.present();
    }

    openRights(document: Document) {
        this.selectedDocument = document;
        this.isRightsOpen = true;
        this.loadRights();
    }

    loadRights() {
        this.documentsService.getRights(this.selectedDocument.id).subscribe(val => {
            this.rights = val;
        });
    }

    async addRight() {
        let right = {} as DocumentRight;
        if (this.rightUser.id > 0) {
            right.userId = this.rightUser.id;
        } else if (this.rightGroup.id > 0) {
            right.groupId = this.rightGroup.id;
        } else {
            this.objectService.warningMessage(this.languageS.trans('Please select a user or a group!'));
            return;
        }
        right.mayWrite = this.rightMayWrite;
        if (!await this.loadingService.show()) { return; }
        this.documentsService.addRight(this.selectedDocument.id, right).subscribe({
            next: async (val) => {
                await this.loadingService.hide();
                this.objectService.responseMessage(val);
                this.resetRightForm();
                this.loadRights();
            },
            error: async (err) => {
                await this.loadingService.hide();
                this.objectService.errorMessage(err);
            }
        });
    }

    resetRightForm() {
        this.rightUser = new User();
        this.rightGroup = new Group();
        this.rightMayWrite = false;
    }

    rightLabel(right: DocumentRight) {
        let user = this.users.find(u => u.id == right.userId);
        if (user) { return user.fullName; }
        let group = this.groups.find(g => g.id == right.groupId);
        if (group) { return group.name; }
        return right.userId > 0 ? "#" + right.userId : "#" + right.groupId;
    }

    removeRight(right: DocumentRight) {
        this.documentsService.removeRight(this.selectedDocument.id, right.id).subscribe(val => {
            this.objectService.responseMessage(val);
            this.loadRights();
        });
    }

    openMove(document: Document) {
        this.selectedDocument = document;
        this.moveFolders = this.folders.slice();
        this.moveTarget = document.folderId ? document.folderId : 0;
        this.isMoveOpen = true;
    }

    async submitMove() {
        if (!await this.loadingService.show()) { return; }
        if (this.moveTarget == 0) {
            this.documentsService.moveToRoot(this.selectedDocument.id).subscribe({
                next: async (val) => {
                    await this.loadingService.hide();
                    this.objectService.responseMessage(val);
                    this.isMoveOpen = false;
                    this.readData();
                },
                error: async (err) => {
                    await this.loadingService.hide();
                    this.objectService.errorMessage(err);
                }
            });
        } else {
            this.documentsService.moveDocument(this.selectedDocument.id, this.moveTarget).subscribe({
                next: async (val) => {
                    await this.loadingService.hide();
                    this.objectService.responseMessage(val);
                    this.isMoveOpen = false;
                    this.readData();
                },
                error: async (err) => {
                    await this.loadingService.hide();
                    this.objectService.errorMessage(err);
                }
            });
        }
    }

    openDocumentMenu(ev: any, document: Document) {
        this.menuEvent = ev;
        this.menuDocument = document;
        this.isDocumentMenuOpen = true;
    }

    openFolderMenu(ev: any, folder: DocumentFolder) {
        this.menuEvent = ev;
        this.menuFolder = folder;
        this.isFolderMenuOpen = true;
    }

    openVersionMenu(ev: any, version: DocumentVersion) {
        this.menuEvent = ev;
        this.menuVersion = version;
        this.isVersionMenuOpen = true;
    }

    mimeIcon(document: Document) {
        if (!document.mimeType) { return 'document'; }
        if (document.mimeType.startsWith('image/')) { return 'image'; }
        if (document.mimeType.startsWith('video/')) { return 'videocam'; }
        if (document.mimeType.startsWith('audio/')) { return 'musical-notes'; }
        if (document.mimeType == 'application/pdf') { return 'document-attach'; }
        if (document.mimeType.startsWith('text/')) { return 'document-text'; }
        return 'document';
    }

    formatSize(size: number) {
        if (!size) { return ""; }
        if (size < 1024) { return size + " B"; }
        if (size < 1024 * 1024) { return (size / 1024).toFixed(1) + " KB"; }
        if (size < 1024 * 1024 * 1024) { return (size / (1024 * 1024)).toFixed(1) + " MB"; }
        return (size / (1024 * 1024 * 1024)).toFixed(1) + " GB";
    }
}
