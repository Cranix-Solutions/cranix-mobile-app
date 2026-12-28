import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';
import { Observable } from 'rxjs';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LoadingService } from 'src/app/services/loading.service';
import { ServerResponse } from '../models/server-models';

/**
 * The kind of viewer that fits the content of a document.
 * Everything the browser can not render natively falls back to 'download'.
 */
export type DocumentViewKind = 'image' | 'video' | 'audio' | 'pdf' | 'html' | 'markdown' | 'text' | 'download';

/**
 * A single document that can be shown in the viewer.
 */
export interface DocumentViewItem {
    name: string;
    fileName: string;
    mimeType: string;
    size?: number;
    /** When true the textual content (html, markdown, text) may be edited and saved. */
    editable?: boolean;
}

/**
 * Describes where the viewer gets its content and how edited content is stored.
 * The viewer is intentionally service agnostic so the documents page, the my
 * files page and the trusted sharing module can all reuse it.
 */
export interface DocumentViewerSource {
    /** The documents to show. More than one image enables the slideshow. */
    items: DocumentViewItem[];
    /** Index of the item to open first. */
    startIndex?: number;
    /** Loads the binary content of an item. */
    loadContent: (item: DocumentViewItem, index: number) => Observable<Blob>;
    /** Stores edited textual content. When missing the viewer is read only. */
    saveContent?: (item: DocumentViewItem, index: number, content: string, comment: string) => Observable<ServerResponse>;
}

const TEXT_APP_TYPES: string[] = [
    'application/json',
    'application/xml',
    'application/javascript',
    'application/x-javascript',
    'application/x-sh',
    'application/x-yaml',
    'application/yaml',
    'application/sql',
    'application/x-httpd-php',
    'application/x-python'
];

const TEXT_EXTENSIONS: string[] = [
    '.txt', '.text', '.log', '.csv', '.tsv', '.json', '.xml', '.yaml', '.yml', '.ini', '.conf',
    '.cfg', '.properties', '.sh', '.bash', '.js', '.mjs', '.ts', '.css', '.scss', '.html', '.htm',
    '.c', '.h', '.cpp', '.hpp', '.cs', '.java', '.py', '.rb', '.php', '.go', '.rs', '.sql', '.pl'
];

/**
 * Decides how a document should be displayed in the browser based on its mime
 * type and, as a fallback, its file name extension.
 */
export function documentViewKind(item: { mimeType: string, fileName?: string }): DocumentViewKind {
    const mimeType = (item.mimeType || '').toLowerCase();
    const fileName = (item.fileName || '').toLowerCase();
    if (mimeType.startsWith('image/')) { return 'image'; }
    if (mimeType.startsWith('video/')) { return 'video'; }
    if (mimeType.startsWith('audio/')) { return 'audio'; }
    if (mimeType === 'application/pdf') { return 'pdf'; }
    if (mimeType === 'text/html') { return 'html'; }
    if (mimeType === 'text/markdown' || mimeType === 'text/x-markdown'
        || fileName.endsWith('.md') || fileName.endsWith('.markdown')) {
        return 'markdown';
    }
    if (mimeType.startsWith('text/')
        || TEXT_APP_TYPES.indexOf(mimeType) != -1
        || TEXT_EXTENSIONS.some(ext => fileName.endsWith(ext))) {
        return 'text';
    }
    return 'download';
}

/** Textual kinds are loaded as text and can be shown or edited in an editor. */
export function isTextualKind(kind: DocumentViewKind): boolean {
    return kind === 'html' || kind === 'markdown' || kind === 'text';
}

/**
 * A reusable modal that shows documents inline instead of forcing the user to
 * download them: images, videos, audio, PDF, online (HTML) documents, markdown
 * and plain text / source code. Textual content can be edited and saved when the
 * source provides a save callback.
 */
@Component({
    standalone: false,
    selector: 'cranix-document-viewer',
    templateUrl: './cranix-document-viewer.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./cranix-document-viewer.component.scss'],
})
export class CranixDocumentViewerComponent implements OnDestroy {

    /**
     * When true the viewer is rendered inline (filling its host element) instead
     * of inside an ion-modal. The default is the modal used by the documents and
     * my files pages.
     */
    @Input() inline: boolean = false;

    @Output() didClose = new EventEmitter<void>();

    isOpen: boolean = false;
    source: DocumentViewerSource = null;
    items: DocumentViewItem[] = [];
    index: number = 0;
    comment: string = "";

    textContent: string = "";
    markdownPreview: boolean = false;

    mediaUrl: SafeUrl = null;
    pdfUrl: SafeResourceUrl = null;
    private rawObjectUrl: string = "";
    private loadedBlob: Blob = null;

    mediaWidth: string = "";
    mediaHeight: string = "";

    slideshowPlaying: boolean = false;
    private slideshowTimer: any = null;

    constructor(
        private sanitizer: DomSanitizer,
        private objectService: GenericObjectService,
        private loadingService: LoadingService
    ) { }

    /**
     * Opens the viewer with the given source. The first item (or startIndex) is
     * loaded immediately.
     */
    open(source: DocumentViewerSource) {
        this.source = source;
        this.items = source && source.items ? source.items : [];
        this.index = source && source.startIndex ? source.startIndex : 0;
        if (this.index < 0 || this.index >= this.items.length) { this.index = 0; }
        this.comment = "";
        this.markdownPreview = true;
        this.isOpen = true;
        this.loadCurrent();
    }

    close() {
        if (!this.isOpen) { return; }
        this.stopSlideshow();
        this.releaseContent();
        this.isOpen = false;
        this.items = [];
        this.index = 0;
        this.source = null;
        this.markdownPreview = false;
        this.comment = "";
        this.didClose.emit();
    }

    current(): DocumentViewItem {
        return this.items[this.index];
    }

    kind(item?: DocumentViewItem): DocumentViewKind {
        return documentViewKind(item || this.current() || { mimeType: '' });
    }

    isImage(item?: DocumentViewItem): boolean { return this.kind(item) === 'image'; }
    isVideo(item?: DocumentViewItem): boolean { return this.kind(item) === 'video'; }
    isAudio(item?: DocumentViewItem): boolean { return this.kind(item) === 'audio'; }
    isPdf(item?: DocumentViewItem): boolean { return this.kind(item) === 'pdf'; }
    isHtml(item?: DocumentViewItem): boolean { return this.kind(item) === 'html'; }
    isMarkdown(item?: DocumentViewItem): boolean { return this.kind(item) === 'markdown'; }
    isText(item?: DocumentViewItem): boolean { return this.kind(item) === 'text'; }
    isDownload(item?: DocumentViewItem): boolean { return this.kind(item) === 'download'; }

    /** True for content that is loaded and shown as text. */
    isTextual(item?: DocumentViewItem): boolean { return isTextualKind(this.kind(item)); }

    /** True when the current document may be edited by the user. */
    isEditable(item?: DocumentViewItem): boolean {
        const doc = item || this.current();
        return !!doc && !!doc.editable && this.isTextual(doc);
    }

    /** True when a save action can be offered. */
    canSave(): boolean {
        return this.isEditable() && !!this.source && !!this.source.saveContent;
    }

    /** True for a markdown document whose source is currently shown for editing. */
    showMarkdownSource(): boolean {
        return this.isMarkdown() && this.isEditable() && !this.markdownPreview;
    }

    renderedMarkdown: string = "";
    private markedLib: any = null;

    /**
     * Renders the current text as HTML. Marked is loaded lazily so that it does
     * not end up in the initial bundle. Angular sanitizes the HTML on binding.
     */
    private async updateRenderedMarkdown() {
        const markdown = this.textContent || "";
        try {
            if (!this.markedLib) {
                const module: any = await import('marked');
                this.markedLib = module.marked || module.default;
            }
            this.renderedMarkdown = this.markedLib.parse(markdown, { async: false });
        } catch (err) {
            this.renderedMarkdown = "";
        }
    }

    async loadCurrent() {
        this.releaseContent();
        this.resetMediaSize();
        this.textContent = "";
        const item = this.current();
        if (!item || !this.source) { return; }
        const kind = this.kind(item);
        // Do not show the blocking loading overlay while the slideshow is
        // running, otherwise it would pop up on every slide.
        const showLoading = !this.slideshowPlaying;
        if (showLoading && !await this.loadingService.show()) { return; }
        this.source.loadContent(item, this.index).subscribe({
            next: async (blob) => {
                this.loadedBlob = blob;
                if (isTextualKind(kind)) {
                    try {
                        this.textContent = await blob.text();
                    } catch (err) {
                        this.textContent = "";
                    }
                    if (kind === 'markdown') {
                        this.updateRenderedMarkdown();
                    }
                } else {
                    this.rawObjectUrl = window.URL.createObjectURL(blob);
                    if (kind === 'pdf') {
                        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.rawObjectUrl);
                    } else {
                        this.mediaUrl = this.sanitizer.bypassSecurityTrustUrl(this.rawObjectUrl);
                    }
                }
                if (showLoading) { await this.loadingService.hide(); }
            },
            error: async (err) => {
                if (showLoading) { await this.loadingService.hide(); }
                this.objectService.errorMessage(err);
                this.close();
            }
        });
    }

    private releaseContent() {
        if (this.rawObjectUrl) {
            window.URL.revokeObjectURL(this.rawObjectUrl);
            this.rawObjectUrl = "";
        }
        this.mediaUrl = null;
        this.pdfUrl = null;
        this.loadedBlob = null;
    }

    /**
     * Sizes the modal to the aspect ratio of the loaded media and clamps it to
     * the available viewport.
     */
    onMediaLoaded(event: Event) {
        const el = event.target as HTMLImageElement | HTMLVideoElement;
        let naturalWidth = 0;
        let naturalHeight = 0;
        if (el instanceof HTMLVideoElement) {
            naturalWidth = el.videoWidth;
            naturalHeight = el.videoHeight;
        } else if (el instanceof HTMLImageElement) {
            naturalWidth = el.naturalWidth;
            naturalHeight = el.naturalHeight;
        }
        this.fitMediaToViewport(naturalWidth, naturalHeight);
    }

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

    resetMediaSize() {
        this.mediaWidth = "";
        this.mediaHeight = "";
    }

    /** True when the current view contains more than one image. */
    hasSlideshow(): boolean {
        return this.items.length > 1
            && this.isImage()
            && this.items.every(item => this.isImage(item));
    }

    nextMedia() {
        if (this.items.length < 2) { return; }
        this.index = (this.index + 1) % this.items.length;
        this.loadCurrent();
    }

    prevMedia() {
        if (this.items.length < 2) { return; }
        this.index = (this.index - 1 + this.items.length) % this.items.length;
        this.loadCurrent();
    }

    toggleSlideshow() {
        if (this.slideshowPlaying) {
            this.stopSlideshow();
        } else {
            this.startSlideshow();
        }
    }

    startSlideshow() {
        if (!this.hasSlideshow()) { return; }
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

    toggleMarkdownPreview() {
        this.markdownPreview = !this.markdownPreview;
        if (this.markdownPreview) {
            this.updateRenderedMarkdown();
        }
    }

    /** Downloads the currently loaded content. */
    download() {
        const item = this.current();
        if (!item || !this.loadedBlob) { return; }
        const url = window.URL.createObjectURL(this.loadedBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = item.fileName || item.name || 'download';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    async save() {
        if (!this.canSave()) { return; }
        const item = this.current();
        if (!await this.loadingService.show()) { return; }
        this.source.saveContent(item, this.index, this.textContent || "", this.comment).subscribe({
            next: async (val) => {
                await this.loadingService.hide();
                this.objectService.responseMessage(val);
                // The API answers with HTTP 200 even for errors.
                if (val.code != 'OK') { return; }
                if (this.inline) {
                    // Stay on the page and show the just saved version.
                    this.comment = "";
                    this.loadCurrent();
                } else {
                    this.close();
                }
            },
            error: async (err) => {
                await this.loadingService.hide();
                this.objectService.errorMessage(err);
            }
        });
    }

    ngOnDestroy() {
        this.stopSlideshow();
        this.releaseContent();
    }
}
