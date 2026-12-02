import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

// AG Grid v33+ requires modules to be registered explicitly; the packages no
// longer register them automatically. Without this, features such as cellStyle,
// cellClass and row styling silently have no effect.
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';

import { AppModule }   from './app/app.module';
import { environment } from './environments/environment';

ModuleRegistry.registerModules([AllCommunityModule]);

if (environment.production) {
  enableProdMode();
}

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.log(err));

