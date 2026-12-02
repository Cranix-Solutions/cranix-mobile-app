import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

// AG Grid / AG Charts v33+ require modules to be registered explicitly; the
// packages no longer register them automatically. Without this, features such
// as cellStyle (grid) and the charts themselves silently have no effect.
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import {
  ModuleRegistry as AgChartsModuleRegistry,
  AllCommunityModule as AgChartsAllCommunityModule,
} from 'ag-charts-community';

import { AppModule }   from './app/app.module';
import { environment } from './environments/environment';

ModuleRegistry.registerModules([AllCommunityModule]);
AgChartsModuleRegistry.registerModules(AgChartsAllCommunityModule);

if (environment.production) {
  enableProdMode();
}

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.log(err));

