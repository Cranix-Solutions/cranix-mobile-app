import { Component, OnInit, ChangeDetectionStrategy, ViewChild } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { map } from 'rxjs';
import { AlertController } from '@ionic/angular/lazy';
import { Storage } from '@ionic/storage-angular';
import { AuthenticationService } from 'src/app/services/auth.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LanguageService } from 'src/app/services/language.service';
import { DocumentsService } from 'src/app/services/documents.service';
import { LoadingService } from 'src/app/services/loading.service';
import { CranixDocumentViewerComponent, DocumentViewItem, DocumentViewerSource, documentViewKind, isTextualKind } from 'src/app/shared/cranix-document-viewer/cranix-document-viewer.component';
import { Document, DocumentFolder, DocumentRight, DocumentShare, DocumentVersion, Group, User } from 'src/app/shared/models/data-model';

@Component({
    standalone: false,
    selector: 'cranix-documents',
    templateUrl: './documents.page.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./documents.page.scss'],
})
export class DocumentsPage implements OnInit {

    @ViewChild('viewer') viewer: CranixDocumentViewerComponent;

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

    isShareOpen: boolean = false
    shares: DocumentShare[] = []
    shareDocumentId: number = 0
    shareUsers: User[] = []
    shareGroups: Group[] = []
    shareEmail: string = ""
    shareMayWrite: boolean = false
    shareValidFrom: string = ""
    shareValidUntil: string = ""

    constructor(
        public authService: AuthenticationService,
        public objectService: GenericObjectService,
        public languageS: LanguageService,
        public alertCtrl: AlertController,
        private documentsService: DocumentsService,
        private loadingService: LoadingService,
        private storage: Storage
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
     * True when the document can be shown inline in the browser (image, video,
     * audio, pdf, online html, markdown or plain text). Everything else is
     * downloaded instead.
     */
    isViewable(document: Document): boolean {
        return documentViewKind(document) != 'download';
    }

    /**
     * Opens a document in the shared document viewer. Types the browser can not
     * render are downloaded as before.
     */
    openDocument(document: Document) {
        if (!this.isViewable(document)) {
            this.downloadDocument(document);
            return;
        }
        if (!this.viewer) { return; }
        this.viewer.open(this.buildDocumentSource(document, this.currentDocs));
    }

    private toViewItem(document: Document, editable: boolean = false): DocumentViewItem {
        return {
            name: document.name,
            fileName: document.fileName,
            mimeType: document.mimeType,
            size: document.size,
            editable: editable
        };
    }

    private toBlob(resp: HttpResponse<Blob>, document: Document): Blob {
        const contentType = resp.headers.get('Content-Type') || document.mimeType || 'application/octet-stream';
        return new Blob([resp.body!], { type: contentType });
    }

    /**
     * Builds the source for the shared viewer. When an image is opened all
     * images of the current view are handed over so the viewer can offer a
     * slideshow.
     */
    buildDocumentSource(document: Document, candidates: Document[] = []): DocumentViewerSource {
        let docs: Document[] = [document];
        let startIndex = 0;
        if (documentViewKind(document) === 'image' && candidates.length > 0) {
            const images = candidates.filter(d => documentViewKind(d) === 'image');
            const idx = images.findIndex(d => d.id == document.id);
            if (idx >= 0) {
                docs = images;
                startIndex = idx;
            }
        }
        const mayEdit = this.mayEditContent(document);
        const items = docs.map((d, i) => this.toViewItem(d, i == startIndex && mayEdit));
        const source: DocumentViewerSource = {
            items: items,
            startIndex: startIndex,
            loadContent: (item, index) => this.documentsService.getContent(docs[index].id)
                .pipe(map(resp => this.toBlob(resp, docs[index])))
        };
        if (mayEdit) {
            source.saveContent = (item, index, content, comment) =>
                this.documentsService.addVersion(docs[index].id, this.buildContentFormData(docs[index], content, comment));
        }
        return source;
    }

    /**
     * Textual documents (html, markdown, plain text / code) may be edited and
     * saved as a new version when the user is allowed to modify the document.
     */
    mayEditContent(document: Document): boolean {
        return isTextualKind(documentViewKind(document)) && this.canEditOnline(document);
    }

    /**
     * Refreshes the current view (and the open version list) after the viewer
     * was closed, e.g. after a document was edited and saved.
     */
    onViewerClose() {
        if (this.isVersionsOpen) { this.loadVersions(); }
        this.readData();
    }

    private buildContentFormData(document: Document, content: string, comment: string): FormData {
        let fd = new FormData();
        fd.append('file', new Blob([content], { type: document.mimeType || 'text/html' }), this.contentFileName(document));
        if (comment && comment.length > 0) { fd.append('comment', comment); }
        return fd;
    }

    /**
     * Keeps the real file name (and therefore its extension and content type)
     * when saving edited textual content.
     */
    contentFileName(document: Document): string {
        if (document.fileName && document.fileName.length > 0) { return document.fileName; }
        let base = (document.name && document.name.length > 0) ? document.name : "document";
        return base.replace(/[^a-zA-Z0-9._\- ]/g, "_") + ".txt";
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

    /**
     * Opens a version of the document in the shared viewer. Types the browser
     * can not render are ignored here; they can be downloaded from the version
     * list instead.
     */
    openVersionContent(version: DocumentVersion) {
        const document = this.selectedDocument;
        if (!this.isViewable(document) || !this.viewer) { return; }
        const mayEdit = this.mayEditContent(document) && version.isCurrent;
        const item: DocumentViewItem = {
            name: document.name + ' (' + this.languageS.trans('Version') + ' ' + version.versionNumber + ')',
            fileName: version.fileName,
            mimeType: version.mimeType || document.mimeType,
            size: version.size,
            editable: mayEdit
        };
        const source: DocumentViewerSource = {
            items: [item],
            startIndex: 0,
            loadContent: () => this.documentsService.getVersionContent(document.id, version.versionNumber)
                .pipe(map(resp => this.toBlob(resp, document)))
        };
        if (mayEdit) {
            source.saveContent = (it, index, content, comment) =>
                this.documentsService.addVersion(document.id, this.buildContentFormData(document, content, comment));
        }
        this.viewer.open(source);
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

    /**
     * External access is offered to users who may modify the document (owner or
     * holder of a write right) and who own the documents.modify permission.
     */
    canShare(document: Document): boolean {
        return this.authService.isAllowed('documents.modify') && !!document && document.mayWrite;
    }

    /**
     * Opens the share dialog. The recipient and the validity are kept when the
     * dialog is reopened for the same document (e.g. to retry after an error)
     * and reset only when another document is shared.
     */
    openShares(document: Document) {
        if (this.shareDocumentId !== document.id) {
            this.shareDocumentId = document.id;
            this.resetShareForm();
            this.shares = [];
        }
        this.selectedDocument = document;
        this.isShareOpen = true;
        this.loadShares();
    }

    loadShares() {
        this.documentsService.getShares(this.selectedDocument.id).subscribe(val => this.shares = val);
    }

    resetShareForm() {
        this.shareUsers = [];
        this.shareGroups = [];
        this.shareEmail = "";
        this.shareMayWrite = false;
        this.shareValidFrom = "";
        this.shareValidUntil = "";
    }

    shareRecipient(share: DocumentShare): string {
        let name = "";
        if (share.sharedWith && share.sharedWith.fullName) { name = share.sharedWith.fullName; }
        else if (share.sharedWith && share.sharedWith.uid) { name = share.sharedWith.uid; }
        else { name = share.emailAddress; }
        if (share.sharedGroup && share.sharedGroup.name) { name = name + " (" + share.sharedGroup.name + ")"; }
        return name;
    }

    /**
     * A datetime-local input delivers e.g. "2026-01-01T10:00". The backend
     * parses ISO-8601 dates, so the seconds are appended when they are missing.
     */
    private toIsoDate(value: string): string {
        if (!value) { return value; }
        return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? value + ":00" : value;
    }

    async submitShare() {
        const userIds = (this.shareUsers || []).filter(u => u && u.id > 0).map(u => u.id);
        const groupIds = (this.shareGroups || []).filter(g => g && g.id > 0).map(g => g.id);
        const hasEmail = !!this.shareEmail && this.shareEmail.length > 0;
        if (userIds.length == 0 && groupIds.length == 0 && !hasEmail) {
            this.objectService.warningMessage(this.languageS.trans('Please select a user, a group or enter an email address!'));
            return;
        }
        let share = new DocumentShare();
        if (userIds.length > 0) { share.userIds = userIds; }
        if (groupIds.length > 0) { share.groupIds = groupIds; }
        if (hasEmail) { share.emailAddress = this.shareEmail; }
        share.mayWrite = this.shareMayWrite;
        if (this.shareValidFrom) { share.validFrom = this.toIsoDate(this.shareValidFrom); }
        if (this.shareValidUntil) { share.validUntil = this.toIsoDate(this.shareValidUntil); }
        if (!await this.loadingService.show()) { return; }
        this.documentsService.share(this.selectedDocument.id, share).subscribe({
            next: async (val) => {
                await this.loadingService.hide();
                this.objectService.responseMessage(val);
                // The CRANIX API answers with HTTP 200 even for errors. Only clear
                // the form and reload the list when the share was really created.
                if (val.code == 'OK') {
                    this.resetShareForm();
                    this.loadShares();
                }
            },
            error: async (err) => {
                await this.loadingService.hide();
                this.objectService.errorMessage(err);
            }
        });
    }

    async revokeShare(share: DocumentShare) {
        const alert = await this.alertCtrl.create({
            header: this.languageS.trans('Confirm!'),
            message: this.languageS.trans('Do you realy want to revoke the access?') + " " + this.shareRecipient(share),
            buttons: [
                { text: this.languageS.trans('Cancel'), role: 'cancel' },
                {
                    text: this.languageS.trans('OK'),
                    handler: () => {
                        this.documentsService.revokeShare(this.selectedDocument.id, share.id).subscribe(val => {
                            this.objectService.responseMessage(val);
                            this.loadShares();
                        });
                    }
                }
            ]
        });
        alert.present();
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
