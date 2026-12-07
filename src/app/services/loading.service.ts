import { Injectable } from '@angular/core';
import { LanguageService } from './language.service';
import { UiService } from 'src/app/ui/ui.service';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {

  constructor(
    private uiService: UiService,
    private languageService: LanguageService
  ) { }

  async show(): Promise<boolean> {
    return this.uiService.showLoading(
      this.languageService.trans('Request was sent. Please be patient!')
    );
  }

  async hide(): Promise<void> {
    return this.uiService.hideLoading();
  }
}
